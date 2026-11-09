namespace Ally
{
    /**
     * The controller for the widget that lets members send emails to the group
     */
    export class GroupSendEmailController implements ng.IController
    {
        static $inject = ["$http", "fellowResidents", "$rootScope", "SiteInfo", "$scope", "$timeout"];

        isLoadingEmail: boolean = false;
        allEmailGroups: GroupEmailInfo[];
        missingPhoneGroup?: GroupEmailInfo;
        availableEmailGroups: GroupEmailInfo[];
        selectedRecipient: GroupEmailInfo;
        messageObject = new HomeEmailMessage();
        defaultMessageRecipient: GroupEmailInfo;
        showDiscussionEveryoneWarning: boolean = false;
        showDiscussionLargeWarning: boolean = false;
        showUseDiscussSuggestion: boolean = false;
        showSendConfirmation: boolean = false;
        sendConfirmationMessage: string = "";
        showEmailForbidden: boolean = false;
        showRestrictedGroupWarning: boolean = false;
        showSendEmail = true;
        groupEmailAddress = "";
        committee: Ally.Committee;
        defaultSubject: string = "A message from your neighbor";
        memberLabel: string = "resident";
        memberPageName: string = "Residents";
        groupEmailDomain: string;
        allSendAsOptions: EmailSendAsOption[] = [];
        filteredSendAsOptions: EmailSendAsOption[] = [];
        selectedSendAs: EmailSendAsOption;
        shouldShowGroupMembers = false;
        isPremiumPlanActive = false;
        isSiteManager = false;
        selectedSmsRecipients: FellowChtnResident[] = [];
        messageBodyEditor: ITinyMce | null = null;


        /**
         * The constructor for the class
         */
        constructor( private $http: ng.IHttpService,
            private fellowResidents: Ally.FellowResidentsService,
            private $rootScope: ng.IRootScopeService,
            private siteInfo: Ally.SiteInfoService,
            private $scope: ng.IScope,
            private $timeout: ng.ITimeoutService )
        {
        }


        /**
         * Called on each controller after all the controllers on an element have been constructed
         */
        $onInit()
        {
            this.groupEmailDomain = "inmail." + AppConfig.baseTld;
            this.isPremiumPlanActive = this.siteInfo.privateSiteInfo.isPremiumPlanActive;
            this.isSiteManager = this.siteInfo.userInfo.isSiteManager;
            this.showSendEmail = true;

            if( this.committee )
            {
                this.messageObject.committeeId = this.committee.committeeId;
                this.defaultSubject = "A message from a committee member";

                this.hookUpWysiwygMessageBody();
            }
            else
            {
                this.loadGroupEmails();

                // Handle the global message that tells this component to prepare a draft of a message
                // to inquire about assessment inaccuracies
                this.$scope.$on( "prepAssessmentEmailToBoard", ( event: ng.IAngularEvent, data: string ) => this.prepBadAssessmentEmailForBoard( data ) );

                if( AppConfig.appShortName === "pta" )
                {
                    this.defaultSubject = "A message from a PTA member";
                    this.memberLabel = "member";
                    this.memberPageName = "Members"
                }
                else
                    this.defaultSubject = "A message from your neighbor";
            }

            this.messageObject.subject = this.defaultSubject;

            this.fellowResidents.getEmailSendAsOptions( this.siteInfo.userInfo ).then( sendAsOptions =>
            {
                this.allSendAsOptions = sendAsOptions;
                this.filteredSendAsOptions = sendAsOptions;
                this.selectedSendAs = sendAsOptions[0]; // getEmailSendAsOptions is guaranteed to return at least one option
            } );
        }


        /**
         * Wire up the WYSIWYG message body editor
         */
        hookUpWysiwygMessageBody()
        {
            this.$timeout( () =>
            {
                console.log( "hookUpWysiwygMessageBody" );

                HtmlUtil2.initTinyMce( "body-rich-editor", 350, { menubar: false, toolbar: "styleselect | bold italic underline | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent link | code" } ).then( e =>
                {
                    this.messageBodyEditor = e;

                    if( this.messageBodyEditor )
                    {
                        if( this.messageObject && this.messageObject.message)
                            this.messageBodyEditor.setContent( this.messageObject.message );
                        else
                            this.messageBodyEditor.setContent( "" );
                    }
                } );
            }, 250 );
        }


        /**
         * Populate the group email options
         */
        loadGroupEmails()
        {
            this.isLoadingEmail = true;

            this.fellowResidents.getGroupEmailObject().then( ( emailList: Ally.GroupEmailInfo[] ) =>
            {
                this.isLoadingEmail = false;
                this.allEmailGroups = emailList;

                this.missingPhoneGroup = this.allEmailGroups.find( g => g.recipientType === FellowResidentsService.RecipientTypeUnverifiedPhone );
                
                // No need to show treasurer in this list since it's a single person
                this.availableEmailGroups = emailList.filter( e => e.recipientType !== "Treasurer" && e.shouldShowInHomeWidget );

                if( this.availableEmailGroups.length > 0 )
                {
                    this.defaultMessageRecipient = this.availableEmailGroups[0];
                    this.selectedRecipient = this.availableEmailGroups[0];
                    this.onSelectEmailGroup();
                }

                this.hookUpWysiwygMessageBody();
            } );
        }


        /**
         * Setup an email to be sent to the board for assessment issues
         */
        prepBadAssessmentEmailForBoard( emitEventData: string )
        {
            const emitDataParts = emitEventData.split( "|" );
            const assessmentAmount = emitDataParts[0];

            let nextPaymentText = null;
            if( emitDataParts.length > 1 )
                nextPaymentText = emitDataParts[1];

            // Create a message to the board
            this.messageObject.recipientType = "board";

            this.messageObject.subject = "Question About Assessment Amount";

            if( nextPaymentText )
                this.messageObject.message = "Hello Boardmembers,\n\nOur association's home page says my next payment of $" + assessmentAmount + " will cover " + nextPaymentText + ", but I believe that is incorrect. My records indicate my next payment of $" + assessmentAmount + " should pay for [INSERT PROPER DATE HERE]. What do you need from me to resolve the issue?\n\n- " + this.siteInfo.userInfo.firstName;
            else
                this.messageObject.message = "Hello Boardmembers,\n\nOur association's home page says my assessment payment is $" + assessmentAmount + ", but I believe that is incorrect. My records indicate my assessment payments should be $INSERT_PROPER_AMOUNT_HERE. What do you need from me to resolve the issue?\n\n- " + this.siteInfo.userInfo.firstName;

            document.getElementById( "send-email-panel" )!.scrollIntoView();
        }


        /**
         * Occurs when the user presses the button to send an email to members of the building
         */
        onSendEmailClicked()
        {
            $( "#message-form" ).validate();
            if( !$( "#message-form" ).valid() )
                return;

            if( this.messageObject.sendMessageType === "text" && this.selectedSmsRecipients.length === 0 )
            {
                alert( "There are no recipients so the message cannot be sent. Please select a different group or change the message type to email." );
                return;
            }

            // Confirm for SMS to be safe
            if( this.messageObject.sendMessageType === "text" && this.selectedSmsRecipients.length > 1 )
            {
                if( !confirm( "You are about to send a text message to " + this.selectedSmsRecipients.length + " recipients. Are you sure you want to do this?" ) )
                    return;
            }

            this.isLoadingEmail = true;

            // Set this flag so we don't redirect if sending results in a 403
            this.$rootScope.dontHandle403 = true;

            this.messageObject.shouldSendAsBoard = this.selectedSendAs.isBoardOption;
            this.messageObject.shouldSendAsCommitteeId = this.selectedSendAs.committee ? this.selectedSendAs.committee.committeeId : null;

            this.messageObject.isBodyHtml = false;
            if( this.messageBodyEditor && this.messageObject.sendMessageType === "email" )
            {
                const textOnlyMessage = this.messageBodyEditor.getContent( { format: 'text' } ).trim();
                if( !textOnlyMessage )
                {
                    this.isLoadingEmail = false;
                    this.$rootScope.dontHandle403 = false;
                    alert( "Message body is required" );
                    return;
                }

                this.messageObject.message = this.messageBodyEditor.getContent();                
                this.messageObject.isBodyHtml = true;
            }

            analytics.track( "sendEmail", {
                recipientId: this.messageObject.recipientType
            } );

            const postUrl = "/api/Email/v2Form";
            let postData: any = this.messageObject;
            let postHeaders: ng.IRequestShortcutConfig = {
                headers: { "Content-Type": undefined } // Need to remove this to avoid the JSON body assumption by the server which blocks file upload
            };

            // Convert the JSON object to FormData for file upload
            postData = new FormData();
            for( const curKey of Object.keys( this.messageObject ) )
            {
                if( curKey === "attachedFiles" )
                    continue;

                const curValue = ( this.messageObject as any )[curKey];
                if( curValue !== null && curValue !== undefined )
                    postData.append( curKey, curValue.toString() );
            }

            // When there are attachments, send as multipart form data
            if( this.messageObject.attachedFiles && this.messageObject.attachedFiles.length > 0 )
            {
                for( const curFile of this.messageObject.attachedFiles )
                    postData.append( "attachedFiles", curFile );

                postHeaders = { headers: { "Content-Type": undefined } }; // Need to remove this to avoid the JSON body assumption by the server
            }

            this.$http.post<string>( postUrl, postData, postHeaders ).then(
                (response) =>
                {
                    this.$rootScope.dontHandle403 = false;
                    this.isLoadingEmail = false;

                    alert( response.data );

                    this.messageObject = new HomeEmailMessage();
                    this.removeAttachedFiles();
                    this.selectedRecipient = this.defaultMessageRecipient;
                    this.messageObject.recipientType = this.defaultMessageRecipient.recipientType;
                    this.messageObject.subject = this.defaultSubject;

                    this.onSelectEmailGroup();

                    if( this.committee )
                        this.messageObject.committeeId = this.committee.committeeId;

                    this.sendConfirmationMessage = response.data || "";
                    this.showSendConfirmation = true;
                    this.showSendEmail = false;
                },
                ( httpResponse: ng.IHttpPromiseCallbackArg<ExceptionResult> ) =>
                {
                    this.isLoadingEmail = false;
                    this.$rootScope.dontHandle403 = false;

                    if( httpResponse.status === 403 )
                    {
                        alert( "There was an error" );
                        this.showEmailForbidden = true;
                    }
                    else
                        alert( "Unable to send email: " + httpResponse.data!.exceptionMessage );
                }
            );
        }


        /**
         * Occurs when the user selects an email group from the drop-down
         */
        onSelectEmailGroup()
        {
            if( !this.selectedRecipient )
                return;

            this.messageObject.recipientType = this.selectedRecipient.recipientType;
            const isCustomRecipientGroup = this.messageObject.recipientType.toUpperCase() === FellowResidentsService.CustomRecipientType;
            this.messageObject.customRecipientShortName = isCustomRecipientGroup ? this.selectedRecipient.recipientTypeName : null;

            this.groupEmailAddress = ( isCustomRecipientGroup ? this.selectedRecipient.recipientTypeName : this.selectedRecipient.recipientType ) + "." + this.siteInfo.publicSiteInfo.shortName + "@inmail." + AppConfig.baseTld;

            // No need to show this right now as the showRestrictedGroupWarning is more clear
            this.showDiscussionEveryoneWarning = false; // this.messageObject.recipientType === "Everyone";

            const isSendingToOwners = this.messageObject.recipientType.toLowerCase().indexOf( "owners" ) !== -1;

            if( !this.showDiscussionEveryoneWarning
                && isSendingToOwners
                && this.siteInfo.privateSiteInfo.numUnits > 30 )
                this.showDiscussionLargeWarning = true;
            else
                this.showDiscussionLargeWarning = false;

            const isSendingToDiscussion = this.messageObject.recipientType.toLowerCase().indexOf( "discussion" ) !== -1;
            const isSendingToBoard = this.messageObject.recipientType.toLowerCase().indexOf( "board" ) !== -1;
            const isSendingToPropMgr = this.messageObject.recipientType.toLowerCase().indexOf( "propertymanagers" ) !== -1;
            const isSendingToUnverifiedPhone = this.messageObject.recipientType === FellowResidentsService.RecipientTypeUnverifiedPhone;

            this.showDiscussionEveryoneWarning = false;
            this.showDiscussionLargeWarning = false;
            this.showUseDiscussSuggestion = !isSendingToDiscussion && !isSendingToBoard && !isSendingToPropMgr && AppConfig.isChtnSite && !isCustomRecipientGroup && !isSendingToUnverifiedPhone;

            this.showRestrictedGroupWarning = this.selectedRecipient.isRestrictedGroup;

            this.filteredSendAsOptions = this.allSendAsOptions;
            if( isSendingToBoard )
            {
                // Users can only send to the board as themselves
                this.filteredSendAsOptions = [this.allSendAsOptions[0]];
                this.selectedSendAs = this.filteredSendAsOptions[0];
            }

            // Filter the list of SMS recipients based on the selected email group
            this.fellowResidents.getResidents().then( ( residents ) =>
            {
                const hasCorrectNotificationLevel = ( r: FellowChtnResident ) =>
                {
                    if( this.messageObject.smsPriority === "emergency" )
                        return r.smsReceiveLevel === "emergency";
                    else if( this.messageObject.smsPriority === "notification" )
                        return r.smsReceiveLevel === "emergency" || r.smsReceiveLevel === "notification";
                    return false;
                };

                this.selectedSmsRecipients = residents.filter( r => this.selectedRecipient.memberUserIds.includes( r.userId ) && r.hasSmsConsent && hasCorrectNotificationLevel( r ) );
            } );
        }


        /**
         * Occurs when the user selects files to attach to the email
         */
        onAttachedFilesSelected( event: Event )
        {
            const fileInput = event.target as HTMLInputElement;
            const files = Array.from( fileInput.files || [] );

            if( files.length > 5 )
                alert( "Only up to 5 files may be attached." );

            this.messageObject.attachedFiles = files.slice( 0, 5 );
        }


        /**
         * Remove all selected attachments
         */
        removeAttachedFiles()
        {
            this.messageObject.attachedFiles = [];
            const fileInput = document.getElementById( "email-attachment-input" ) as HTMLInputElement;
            if( fileInput )
                fileInput.value = "";
        }


        onSendTypeChange()
        {
            console.log( "onSendTypeChange", this.messageObject.sendMessageType );

            if( this.messageObject.sendMessageType === "text" )
            {
                // Text messages cannot have attachments
                this.removeAttachedFiles();

                if( this.messageBodyEditor )
                {
                    this.messageObject.message = this.messageBodyEditor.getContent( { format: 'text' } );
                    this.messageBodyEditor = null;
                }

                if( !this.messageObject.message )
                {
                    if( AppConfig.appShortName === "condo" )
                        this.messageObject.message = "Message from your condo association:\n[ENTER YOUR MESSAGE HERE]\n*Replies are not monitored*";
                    else if( AppConfig.appShortName === "hoa" )
                        this.messageObject.message = "Message from your HOA:\n[ENTER YOUR MESSAGE HERE]\n*Replies are not monitored*";
                    else if( AppConfig.appShortName === "neighborhood" )
                        this.messageObject.message = "Message from your neighborhood group:\n[ENTER YOUR MESSAGE HERE]\n*Replies are not monitored*";
                }
            }
            else if( this.messageObject.sendMessageType === "email" )
            {
                this.hookUpWysiwygMessageBody();
            }
        }


        prepopulateMessageForUnverifiedPhone()
        {
            if( !this.missingPhoneGroup )
            {
                alert( "Unable to find the group for unverified phone numbers. Please contact support." );
                return;
            }

            if( !this.missingPhoneGroup.shouldShowInHomeWidget )
            {
                this.missingPhoneGroup.shouldShowInHomeWidget = true;
                this.availableEmailGroups.push( this.missingPhoneGroup );
            }

            this.selectedRecipient = this.missingPhoneGroup;
            this.onSelectEmailGroup();

            this.messageObject.sendMessageType = "email";
            this.messageObject.subject = "A message from your board - Consider verifying your phone number";
            this.messageObject.message = `Hello,\n\nYour phone number is not verified in the system so it is not eligible to receive important text messages. Please visit your profile page to verify your phone number: ${this.siteInfo.publicSiteInfo.baseUrl}/#!/MyProfile`;
            this.messageObject.shouldSendAsBoard = true;
            this.selectedSendAs = this.filteredSendAsOptions.find( o => o.isBoardOption )!;
        }
    }


    class HomeEmailMessage
    {
        sendMessageType: "email" | "text" = "email";
        subject: string = "";
        message: string = "";
        recipientType: string = "board";
        customRecipientShortName: string | null = "";
        committeeId: number | null = null;
        shouldSendAsBoard: boolean = false;
        shouldSendAsCommitteeId: number | null = null;
        smsPriority: "notification" | "emergency" = "notification";
        isBodyHtml = false;
        attachedFiles: File[] = [];
    }
}


CA.angularApp.component( "groupSendEmail", {
    bindings: {
        committee: "<?"
    },
    templateUrl: "/ngApp/common/group-send-email.html",
    controller: Ally.GroupSendEmailController
} );
