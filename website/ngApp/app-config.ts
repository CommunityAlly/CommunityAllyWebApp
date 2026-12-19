// eslint-disable-next-line no-var
declare var OverrideOriginalUrl: string;


namespace Ally
{
    export class RouteOptions_v3
    {
        path?: string;
        templateHtml?: string;
        menuTitle?: string | null;
        role?: string;
        reloadOnSearch?: boolean;
        pageTitle?: string;
    }

    // For use with the newer Angular component objects
    export class RoutePath_v3
    {
        path: string | null;
        templateHtml: string | null;
        menuTitle: string | null;
        role: string;
        reloadOnSearch: boolean = true;
        pageTitle?: string;

        // Old, unused members
        controller?: any;
        templateUrl?: string;
        controllerAs?: string;
        
        constructor( routeOptions: RouteOptions_v3 )
        {
            if( routeOptions.path && routeOptions.path[0] !== '/' )
                routeOptions.path = "/" + routeOptions.path;

            this.path = routeOptions.path || null;
            this.templateHtml = routeOptions.templateHtml || null;
            this.menuTitle = routeOptions.menuTitle || null;
            this.role = routeOptions.role || Role_Authorized;
            this.reloadOnSearch = routeOptions.reloadOnSearch === undefined ? false : routeOptions.reloadOnSearch;
            this.pageTitle = routeOptions.pageTitle;
        }
    }


    export function globalIsPublicRoute( path: string )
    {
        // Default to the current hash
        if( !path )
            path = window.location.hash;

        // Remove the leading hashbang
        if( HtmlUtil.startsWith( path, "#!" ) )
            path = path.substring( 2 );

        // If the path has a parameter, only test the first word
        const hasParameter = path.indexOf( "/", 1 ) !== -1;
        if( hasParameter )
            path = path.substring( 0, path.indexOf( "/", 1 ) );

        const route = _.find( AppConfig.menu, function( m )
        {
            let testPath = m.path;
            if( !testPath )
                return false;

            // Only test the first part of paths with parameters
            if( hasParameter && testPath.indexOf( "/", 1 ) !== -1 )
                testPath = testPath.substring( 0, testPath.indexOf( "/", 1 ) );

            return testPath === path;
        } );

        if( !route )
            return false;

        return route.role === Role_All;
    }


    export class AppConfigInfo
    {
        appShortName: "condo" | "hoa" | "home" | "neighborhood" | "block-club" | "pta" | "watch" | "service" | "rno" | "homeowner" = "condo";

        /// The full, friendly app name like "Condo Ally" or "HOA Ally"
        appName: string = "";

        /// The full, friendly app name like appName, but with ® or ™
        appNameLegal: string = "";

        baseTld: string = "";
        baseUrl: string = "";
        segmentWriteKey?: string;
        isChtnSite: boolean = false;
        homeName?: string;

        /// The label for a user in this group, starting with an upper-case letter
        memberTypeLabel: string = "";
        menu: Ally.RoutePath_v3[] = [];
        isPublicRoute: ( path: string ) => boolean = globalIsPublicRoute;

        static readonly dwollaPreviewShortNames = ["qa", "dwollademo", "dwollademo1", "900wainslie", "elingtonvillagepoa"];
        static readonly dwollaEnvironmentName = "prod";
        static readonly localNewsAllyDomain = "https://localnewsally2-h7fccdagf6cmdub8.northcentralus-01.azurewebsites.net/";
    }


    export class PeriodicPaymentFrequency
    {
        name: "Monthly" | "Quarterly" | "Semiannually" | "Annually";
        intervalName: "month" | "quarter" | "half-year" | "year";
        id: number;
        signUpNote: string;

        constructor( name: "Monthly" | "Quarterly" | "Semiannually" | "Annually", intervalName: "month" | "quarter" | "half-year" | "year", id: number, signUpNote: string )
        {
            this.name = name;
            this.intervalName = intervalName;
            this.id = id;
            this.signUpNote = signUpNote;
        }
    }
}


// eslint-disable-next-line no-var
var Role_Authorized = "authorized";
// eslint-disable-next-line no-var
var Role_All = "all";
// eslint-disable-next-line no-var
var Role_Manager = "manager";
// eslint-disable-next-line no-var
var Role_Admin = "admin";


// The names need to match the PeriodicPaymentFrequency enum
// eslint-disable-next-line no-var
var PeriodicPaymentFrequencies: Ally.PeriodicPaymentFrequency[] = [
    new Ally.PeriodicPaymentFrequency( "Monthly", "month", 50, "Billed on the 1st of each month" ),
    new Ally.PeriodicPaymentFrequency( "Quarterly", "quarter", 51, "Billed on January 1, April 1, July 1, October 1" ),
    new Ally.PeriodicPaymentFrequency( "Semiannually", "half-year", 52, "Billed on January 1 and July 1" ),
    new Ally.PeriodicPaymentFrequency( "Annually", "year", 53, "Billed on January 1" )
];


// eslint-disable-next-line @typescript-eslint/no-unused-vars
function PaymentFrequencyIdToInfo( frequencyId: number )
{
    if( isNaN( frequencyId ) || frequencyId < 50 )
        return null;

    return PeriodicPaymentFrequencies[frequencyId - 50];
}


// eslint-disable-next-line @typescript-eslint/no-unused-vars
function GetLongPayPeriodNames( intervalName: string )
{
    if( intervalName === "month" )
    {
        return ["January", "February", "March", "April", "May", "June",
            "July", "August", "September", "October", "November", "December"];
    }
    else if( intervalName === "quarter" )
    {
        return ["Q1", "Q2", "Q3", "Q4"];
    }
    else if( intervalName === "half-year" )
    {
        return ["First Half", "Second Half"];
    }

    return null;
}


// eslint-disable-next-line @typescript-eslint/no-unused-vars
function GetShortPayPeriodNames( intervalName: string )
{
    if( intervalName === "month" )
    {
        return ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    }
    else if( intervalName === "quarter" )
    {
        return ["Q1", "Q2", "Q3", "Q4"];
    }
    else if( intervalName === "half-year" )
    {
        return ["1st Half", "2nd Half"];
    }

    return null;
}


///////////////////////////////////////////////////////////////////////////////////////////////////
// Condo Ally
///////////////////////////////////////////////////////////////////////////////////////////////////
const CondoAllyAppConfig: Ally.AppConfigInfo =
{
    appShortName: "condo",
    appName: "Condo Ally",
    appNameLegal: "Condo Ally®",
    baseTld: "condoally.com",
    baseUrl: "https://condoally.com/",
    isChtnSite: true,
    homeName: "Unit",
    memberTypeLabel: "Resident",
    isPublicRoute: Ally.globalIsPublicRoute,
    menu: [
        // Member-only pages
        new Ally.RoutePath_v3( { path: "Home", templateHtml: "<chtn-home></chtn-home>", menuTitle: "Home" } ),
        new Ally.RoutePath_v3( { path: "Home/DiscussionThread/:discussionThreadId", templateHtml: "<chtn-home></chtn-home>", pageTitle: "Discussion Thread" } ),
        new Ally.RoutePath_v3( { path: "Info/Docs", templateHtml: "<association-info></association-info>", menuTitle: "Documents & Info", reloadOnSearch: false, pageTitle: "Documents" } ),
        new Ally.RoutePath_v3( { path: "Info/:viewName", templateHtml: "<association-info></association-info>", pageTitle: "Info" } ),
        new Ally.RoutePath_v3( { path: "Logbook", templateHtml: "<logbook-page></logbook-page>" } ),
        new Ally.RoutePath_v3( { path: "Calendar", templateHtml: "<logbook-page></logbook-page>", menuTitle: "Calendar" }),
        new Ally.RoutePath_v3( { path: "Map", templateHtml: "<chtn-map></chtn-map>", menuTitle: "Map" } ),
        new Ally.RoutePath_v3( { path: "BuildingResidents", templateHtml: "<group-members></group-members>", menuTitle: "Directory" } ),
        new Ally.RoutePath_v3( { path: "Committee/:committeeId/:viewName", templateHtml: "<committee-parent></committee-parent>", pageTitle: "Committee" } ),
        new Ally.RoutePath_v3( { path: "Committee/:committeeId/Home/DiscussionThread/:discussionThreadId", templateHtml: "<committee-parent></committee-parent>" } ),
        new Ally.RoutePath_v3( { path: "EmailChangeConfirm/:emailChangeId", templateHtml: "<email-change-confirm></email-change-confirm>" } ),
        new Ally.RoutePath_v3( { path: "MyProfile", templateHtml: "<my-profile></my-profile>", pageTitle: "My Profile" } ),

        // Public pages
        new Ally.RoutePath_v3( { path: "ForgotPassword", templateHtml: "<forgot-password></forgot-password>", menuTitle: null, role: Role_All, pageTitle: "Forgot Password" } ),
        new Ally.RoutePath_v3( { path: "Login", templateHtml: "<login-page></login-page>", menuTitle: null, role: Role_All, pageTitle: "Login" } ),
        new Ally.RoutePath_v3( { path: "Help", templateHtml: "<help-form></help-form>", menuTitle: null, role: Role_All, pageTitle: "Help" } ),
        new Ally.RoutePath_v3( { path: "SignUp", templateHtml: "<condo-sign-up-wizard></condo-sign-up-wizard>", menuTitle: null, role: Role_All } ),
        new Ally.RoutePath_v3( { path: "EmailAbuse/:idValue", templateHtml: "<email-abuse></email-abuse>", role: Role_All } ),
        new Ally.RoutePath_v3( { path: "DiscussionManage/:idValue", templateHtml: "<discussion-manage></discussion-manage>" } ),
        new Ally.RoutePath_v3( { path: "NeighborSignUp", templateHtml: "<neighbor-sign-up></neighbor-sign-up>", role: Role_All } ),
        new Ally.RoutePath_v3( { path: "GroupRedirect/:appName/:shortName", templateHtml: "<group-redirect></group-redirect>", role: Role_All } ),
        new Ally.RoutePath_v3( { path: "MemberSignUp", templateHtml: "<pending-member-sign-up></pending-member-sign-up>", menuTitle: null, role: Role_All } ),
        new Ally.RoutePath_v3( { path: "Page/:slug", templateHtml: "<custom-page-view></custom-page-view>", menuTitle: null, role: Role_All } ),
        new Ally.RoutePath_v3( { path: "CollectiveCounponTest", templateHtml: "<collective-coupon-detail></collective-coupon-detail>", menuTitle: null, role: Role_All } ),

        // Manager pages
        new Ally.RoutePath_v3( { path: "ManageResidents", templateHtml: "<manage-residents></manage-residents>", menuTitle: "Residents", role: Role_Manager } ),
        new Ally.RoutePath_v3( { path: "ManageCommittees", templateHtml: "<manage-committees></manage-committees>", menuTitle: "Committees", role: Role_Manager } ),
        new Ally.RoutePath_v3( { path: "ManagePolls", templateHtml: "<manage-polls></manage-polls>", menuTitle: "Polls/Voting", role: Role_Manager } ),
        new Ally.RoutePath_v3( { path: "Financials/OnlinePayments", templateHtml: "<financial-parent></financial-parent>", menuTitle: "Financials", role: Role_Manager } ),
        new Ally.RoutePath_v3( { path: "Financials/StripeLinkRefresh", templateHtml: "<stripe-link-refresh></stripe-link-refresh>", role: Role_Manager } ),
        //new Ally.RoutePath_v3( { path: "ManagePayments", templateHtml: "<div class='page'><div>Heads up! This page has moved to Manage -> Financials -> Online Payments. We will be removing this menu item soon.</div></div>", menuTitle: "Online Payments", role: Role_Manager } ),
        //new Ally.RoutePath_v3( { path: "AssessmentHistory", templateHtml: "<div class='page'><div>Heads up! This page has moved to Manage -> Financials -> Assessment History. We will be removing this menu item soon.</div></div>", menuTitle: "Assessment History", role: Role_Manager } ),
        new Ally.RoutePath_v3( { path: "Mailing/Invoice", templateHtml: "<mailing-parent></mailing-parent>", menuTitle: "Mailing/Invoices", role: Role_Manager, pageTitle: "Send Invoice" } ),
        new Ally.RoutePath_v3( { path: "ManageCustomPages", templateHtml: "<manage-custom-pages></manage-custom-pages>", menuTitle: "Custom Pages", role: Role_Manager } ),
        new Ally.RoutePath_v3( { path: "Mailing/:viewName", templateHtml: "<mailing-parent></mailing-parent>", role: Role_Manager, pageTitle: "Mailing" } ),
        new Ally.RoutePath_v3( { path: "Settings/:viewName", templateHtml: "<settings-parent></settings-parent>", role: Role_Manager, pageTitle: "Settings" } ),
        new Ally.RoutePath_v3( { path: "Financials/:viewName", templateHtml: "<financial-parent></financial-parent>", role: Role_Manager, pageTitle: "Financials" } ),
        new Ally.RoutePath_v3( { path: "GroupAmenities", templateHtml: "<group-amenities></group-amenities>", role: Role_Manager, pageTitle: "Survey" } ),
        new Ally.RoutePath_v3( { path: "EformTemplateListing", templateHtml: "<eform-template-listing></eform-template-listing>", menuTitle: null, role: Role_Manager } ),
        new Ally.RoutePath_v3( { path: "EditEformTemplate/:templateId", templateHtml: "<edit-eform-template></edit-eform-template>", menuTitle: null, role: Role_Manager } ),
        new Ally.RoutePath_v3( { path: "CreateEform/:templateOrInstanceId", templateHtml: "<view-eform-instance></view-eform-instance>", menuTitle: null, role: Role_Manager } ),
        new Ally.RoutePath_v3( { path: "ViewEform/:templateOrInstanceId", templateHtml: "<view-eform-instance></view-eform-instance>", menuTitle: null, role: Role_Manager } ),
        new Ally.RoutePath_v3( { path: "EformInstanceListing", templateHtml: "<eform-instance-listing></eform-instance-listing>", menuTitle: "E-Forms", role: Role_Manager } ),
        new Ally.RoutePath_v3( { path: "Settings/SiteSettings", templateHtml: "<settings-parent></settings-parent>", menuTitle: "Settings", role: Role_Manager } ),

        new Ally.RoutePath_v3( { path: "Admin/ManageGroups", templateHtml: "<manage-groups></manage-groups>", menuTitle: "All Groups", role: Role_Admin } ),
        new Ally.RoutePath_v3( { path: "Admin/ManageHomes", templateHtml: "<manage-homes></manage-homes>", menuTitle: "Homes", role: Role_Admin } ),
        new Ally.RoutePath_v3( { path: "Admin/ViewActivityLog", templateHtml: "<view-activity-log></view-activity-log>", menuTitle: "Activity Log", role: Role_Admin } ),
        new Ally.RoutePath_v3( { path: "Admin/ManageAddressPolys", templateHtml: "<manage-address-polys></manage-address-polys>", menuTitle: "View Groups on Map", role: Role_Admin } ),
        new Ally.RoutePath_v3( { path: "Admin/ViewPolys", templateHtml: "<view-polys></view-polys>", menuTitle: "View Polygons", role: Role_Admin } ),
        new Ally.RoutePath_v3( { path: "Admin/ViewResearch", templateHtml: "<view-research></view-research>", menuTitle: "View Research", role: Role_Admin } ),
    ]
};


///////////////////////////////////////////////////////////////////////////////////////////////////
// Neighborhood Watch Ally
///////////////////////////////////////////////////////////////////////////////////////////////////
//const WatchAppConfig: Ally.AppConfigInfo =
//{
//    appShortName: "watch",
//    appName: "Neighborhood Watch Ally",
//    baseTld: "watchally.org",
//    baseUrl: "https://watchally.org/",
//    menu: [
//        new RoutePath( "Home", "/ngApp/watch/member/WatchHome.html", WatchHomeCtrl, "Home" ),
//        new RoutePath( "Members", "/ngApp/watch/member/WatchMembers.html", WatchMembersCtrl, "Members" ),
//        new RoutePath( "Calendar", "/ngApp/watch/member/WatchCalendar.html", WatchCalendarCtrl, "Calendar" ),

//        new Ally.RoutePath_v3( { path: "ForgotPassword", templateHtml: "<forgot-password></forgot-password>", menuTitle: null, role: Role_All } ),
//        new Ally.RoutePath_v3( { path: "Login", templateHtml: "<login-page></login-page>", menuTitle: null, role: Role_All } ),
//        new Ally.RoutePath_v3( { path: "Help", templateHtml: "<help-form></help-form>", menuTitle: null, role: Role_All } ),
//        new Ally.RoutePath_v3( { path: "MyProfile", templateHtml: "<my-profile></my-profile>" } ),

//        new RoutePath( "ManageMembers", "/ngApp/watch/manager/ManageMembers.html", ManageMembersCtrl, "Members", Role_Manager ),
//        new RoutePath( "Settings", "/ngApp/watch/manager/Settings.html", WatchSettingsCtrl, "Settings", Role_Manager ),

//        new RoutePath( "/Admin/ManageWatchGroups", "/ngApp/Admin/ManageAssociations.html", "ManageAssociationsController", "Manage Groups", Role_Admin ),
//        new Ally.RoutePath_v3( { path: "/Admin/ViewActivityLog", templateHtml: "<view-activity-log></view-activity-log>", menuTitle: "View Activity Log", role: Role_Admin } ),
//        new Ally.RoutePath_v3( { path: "/Admin/ManageAddressPolys", templateHtml: "<manage-address-polys></manage-address-polys>", menuTitle: "Edit Addresses", role: Role_Admin } ),
//    ]
//};


///////////////////////////////////////////////////////////////////////////////////////////////////
// Service Professional Ally
///////////////////////////////////////////////////////////////////////////////////////////////////
//const ServiceAppConfig: Ally.AppConfigInfo =
//{
//    appShortName: "service",
//    appName: "Service Professional Ally",
//    baseTld: "serviceally.org",
//    baseUrl: "https://serviceally.org/",
//    menu: [
//        new RoutePath( "Jobs", "/ngApp/service/Jobs.html", ServiceJobsCtrl, "Jobs" ),
//        new RoutePath( "BusinessInfo", "/ngApp/service/BusinessInfo.html", ServiceBusinessInfoCtrl, "Business Info" ),
//        new RoutePath( "Banking", "/ngApp/service/BankInfo.html", ServiceBankInfoCtrl, "Banking" ),

//        new Ally.RoutePath_v3( { path: "ForgotPassword", templateHtml: "<forgot-password></forgot-password>", menuTitle: null, role: Role_All } ),
//        new Ally.RoutePath_v3( { path: "Login", templateHtml: "<login-page></login-page>", menuTitle: null, role: Role_All } ),
//        new Ally.RoutePath_v3( { path: "Help", templateHtml: "<help-form></help-form>", menuTitle: null, role: Role_All } ),
//        new Ally.RoutePath_v3( { path: "MyProfile", templateHtml: "<my-profile></my-profile>" } ),
        
//        new Ally.RoutePath_v3( { path: "/Admin/ViewActivityLog", templateHtml: "<view-activity-log></view-activity-log>", menuTitle: "View Activity Log", role: Role_Admin } ),
//    ]
//};


///////////////////////////////////////////////////////////////////////////////////////////////////
// Home Ally
///////////////////////////////////////////////////////////////////////////////////////////////////
const HomeAppConfig: Ally.AppConfigInfo =
{
    appShortName: "home",
    appName: "Neighbor Ally",
    appNameLegal: "Neighbor Ally™",
    baseTld: "homeally.org",
    baseUrl: "https://homeally.org/",
    isChtnSite: false,
    homeName: "Home",
    memberTypeLabel: "User",
    isPublicRoute: Ally.globalIsPublicRoute,
    menu: [
        //new RoutePath_v2( { path: "ToDo", templateUrl: "/ngApp/home/ToDos.html", controller: ServiceJobsCtrl, menuTitle: "Jobs" } ),
        new Ally.RoutePath_v3( { path: "SignUp", templateHtml: "<home-sign-up></home-sign-up>", role: Role_All } ),
        new Ally.RoutePath_v3( { path: "ForgotPassword", templateHtml: "<forgot-password></forgot-password>", menuTitle: null, role: Role_All } ),
        new Ally.RoutePath_v3( { path: "Login", templateHtml: "<login-page></login-page>", menuTitle: null, role: Role_All } ),
        new Ally.RoutePath_v3( { path: "Help", templateHtml: "<help-form></help-form>", menuTitle: null, role: Role_All } ),
        new Ally.RoutePath_v3( { path: "CPView/:slug", templateHtml: "<custom-page-view></custom-page-view>", menuTitle: null, role: Role_All } ),
        new Ally.RoutePath_v3( { path: "MyProfile", templateHtml: "<my-profile></my-profile>" } ),

        new Ally.RoutePath_v3( { path: "Home", templateHtml: "<home-group-home></home-group-home>", menuTitle: "Home" } ),
        new Ally.RoutePath_v3( { path: "Info/Docs", templateHtml: "<association-info></association-info>", menuTitle: "Documents & Info" } ),
        new Ally.RoutePath_v3( { path: "Info/:viewName", templateHtml: "<association-info></association-info>" } ),
        new Ally.RoutePath_v3( { path: "Logbook", templateHtml: "<logbook-page></logbook-page>" } ),
        new Ally.RoutePath_v3( { path: "Calendar", templateHtml: "<logbook-page></logbook-page>", menuTitle: "Calendar" } ),
        new Ally.RoutePath_v3( { path: "Users", templateHtml: "<home-users></home-users>", menuTitle: "Users", role: Role_Manager } ),

        //new Ally.RoutePath_v3( { path: "Map", templateHtml: "<chtn-map></chtn-map>", menuTitle: "Map" } ),

        new Ally.RoutePath_v3( { path: "Admin/ViewActivityLog", templateHtml: "<view-activity-log></view-activity-log>", menuTitle: "View Activity Log", role: Role_Admin } ),
        new Ally.RoutePath_v3( { path: "HomeSignUp", templateHtml: "<neighbor-sign-up></neighbor-sign-up>", role: Role_All } )
    ]
};


///////////////////////////////////////////////////////////////////////////////////////////////////
// Neighbor Ally
///////////////////////////////////////////////////////////////////////////////////////////////////
const NeighborAppConfig: Ally.AppConfigInfo = _.clone( HomeAppConfig );
NeighborAppConfig.appName = "Neighbor Ally";
NeighborAppConfig.appNameLegal = "Neighbor Ally™";
NeighborAppConfig.baseTld = "neighborally.org";
NeighborAppConfig.baseUrl = "https://neighborally.org/";


///////////////////////////////////////////////////////////////////////////////////////////////////
// HOA Ally
///////////////////////////////////////////////////////////////////////////////////////////////////
const HOAAppConfig: Ally.AppConfigInfo = _.clone( CondoAllyAppConfig );
HOAAppConfig.appShortName = "hoa";
HOAAppConfig.appName = "HOA Ally";
HOAAppConfig.appNameLegal = "HOA Ally®";
HOAAppConfig.baseTld = "hoaally.org";
HOAAppConfig.baseUrl = "https://hoaally.org/";
HOAAppConfig.homeName = "Home";

HOAAppConfig.menu.push( new Ally.RoutePath_v3( { path: "HoaSignUp", templateHtml: "<hoa-sign-up-wizard></hoa-sign-up-wizard>", role: Role_All } ) );


///////////////////////////////////////////////////////////////////////////////////////////////////
// Neighborhood Ally
///////////////////////////////////////////////////////////////////////////////////////////////////
const NeighborhoodAppConfig: Ally.AppConfigInfo = _.clone( CondoAllyAppConfig );
NeighborhoodAppConfig.appShortName = "neighborhood";
NeighborhoodAppConfig.appName = "Neighborhood Ally";
NeighborhoodAppConfig.appNameLegal = "Neighborhood Ally™";
NeighborhoodAppConfig.baseTld = "neighborhoodally.org";
NeighborhoodAppConfig.baseUrl = "https://neighborhoodally.org/";
NeighborhoodAppConfig.homeName = "Home";

const NeighborHiddenPageTitles = ["Residents", "Directory", "Financials", "Polls/Voting", "Mailing/Invoices"];

// Remove Residents and Manage Residents
NeighborhoodAppConfig.menu = _.reject( NeighborhoodAppConfig.menu, function( mi ) { return NeighborHiddenPageTitles.includes( mi.menuTitle! ); } );

// Add them back under the name "Members"
NeighborhoodAppConfig.menu.push( new Ally.RoutePath_v3( { path: "BuildingResidents", templateHtml: "<group-members></group-members>", menuTitle: "Members" } ) );
NeighborhoodAppConfig.menu.splice( 0, 0, new Ally.RoutePath_v3( { path: "ManageResidents", templateHtml: "<manage-residents></manage-residents>", menuTitle: "Members", role: Role_Manager } ) );

// Remove assessment history and add dues history
NeighborhoodAppConfig.menu = _.reject( NeighborhoodAppConfig.menu, function( mi ) { return mi.menuTitle === "Assessment History"; } );
//NeighborhoodAppConfig.menu.splice( 3, 0, new Ally.RoutePath_v3( { path: "DuesHistory", menuTitle:"Dues History", templateHtml: "<dues-history></dues-history>", role: Role_Manager } ) );

NeighborhoodAppConfig.menu.push( new Ally.RoutePath_v3( { path: "NeighborhoodSignUp", templateHtml: "<neighborhood-sign-up-wizard></neighborhood-sign-up-wizard>", role: Role_All } ) );
//NeighborhoodAppConfig.menu.push( new Ally.RoutePath_v3( { path: "MemberSignUp", templateHtml: "<pending-member-sign-up></pending-member-sign-up>", role: Role_All } ) );


///////////////////////////////////////////////////////////////////////////////////////////////////
// Block Club Ally
///////////////////////////////////////////////////////////////////////////////////////////////////
const BlockClubAppConfig: Ally.AppConfigInfo = _.clone( CondoAllyAppConfig );
BlockClubAppConfig.appShortName = "block-club";
BlockClubAppConfig.appName = "Block Club Ally";
BlockClubAppConfig.appNameLegal = "Block Club Ally™";
BlockClubAppConfig.baseTld = "blockclubally.org";
BlockClubAppConfig.baseUrl = "https://blockclubally.org/";
BlockClubAppConfig.homeName = "Home";
BlockClubAppConfig.memberTypeLabel = "Member";

// Remove Residents and Manage Residents
BlockClubAppConfig.menu = _.reject( BlockClubAppConfig.menu, function( mi ) { return NeighborHiddenPageTitles.includes( mi.menuTitle! ); } );

// Add them back under the name "Members"
BlockClubAppConfig.menu.push( new Ally.RoutePath_v3( { path: "BuildingResidents", templateHtml: "<group-members></group-members>", menuTitle: "Members" } ) );
BlockClubAppConfig.menu.splice( 0, 0, new Ally.RoutePath_v3( { path: "ManageResidents", templateHtml: "<manage-residents></manage-residents>", menuTitle: "Members", role: Role_Manager } ) );

// Remove assessment history and add dues history
BlockClubAppConfig.menu = _.reject( BlockClubAppConfig.menu, function( mi ) { return mi.menuTitle === "Assessment History"; } );
//BlockClubAppConfig.menu.splice( 3, 0, new Ally.RoutePath_v3( { path: "AssessmentHistory", menuTitle: "Membership Dues History", templateHtml: "<assessment-history></assessment-history>", role: Role_Manager } ) );

BlockClubAppConfig.menu.push( new Ally.RoutePath_v3( { path: "NeighborhoodSignUp", templateHtml: "<neighborhood-sign-up-wizard></neighborhood-sign-up-wizard>", role: Role_All } ) );
//BlockClubAppConfig.menu.push( new Ally.RoutePath_v3( { path: "MemberSignUp", templateHtml: "<pending-member-sign-up></pending-member-sign-up>", role: Role_All } ) );


///////////////////////////////////////////////////////////////////////////////////////////////////
// RNO Ally
///////////////////////////////////////////////////////////////////////////////////////////////////
const RnoAppConfig: Ally.AppConfigInfo = _.clone( CondoAllyAppConfig );
RnoAppConfig.appShortName = "rno";
RnoAppConfig.appName = "RNO Ally";
RnoAppConfig.appNameLegal = "RNO Ally™";
RnoAppConfig.baseTld = "rnoally.org";
RnoAppConfig.baseUrl = "https://rnoally.org/";
RnoAppConfig.homeName = "Home";
RnoAppConfig.memberTypeLabel = "Member";

// Remove Residents and Manage Residents
RnoAppConfig.menu = _.reject( RnoAppConfig.menu, mi => NeighborHiddenPageTitles.includes( mi.menuTitle! ) );

// Add them back under the name "Members"
RnoAppConfig.menu.push( new Ally.RoutePath_v3( { path: "BuildingResidents", templateHtml: "<group-members></group-members>", menuTitle: "Members" } ) );
RnoAppConfig.menu.splice( 0, 0, new Ally.RoutePath_v3( { path: "ManageResidents", templateHtml: "<manage-residents></manage-residents>", menuTitle: "Members", role: Role_Manager } ) );

// Remove assessment history and add dues history
RnoAppConfig.menu = _.reject( RnoAppConfig.menu, function( mi ) { return mi.menuTitle === "Assessment History"; } );
//RnoAppConfig.menu.splice( 3, 0, new Ally.RoutePath_v3( { path: "AssessmentHistory", menuTitle: "Membership Dues History", templateHtml: "<assessment-history></assessment-history>", role: Role_Manager } ) );

RnoAppConfig.menu.push( new Ally.RoutePath_v3( { path: "NeighborhoodSignUp", templateHtml: "<neighborhood-sign-up-wizard></neighborhood-sign-up-wizard>", role: Role_All } ) );


///////////////////////////////////////////////////////////////////////////////////////////////////
// PTA Ally
///////////////////////////////////////////////////////////////////////////////////////////////////
const PtaAppConfig: Ally.AppConfigInfo = _.clone( CondoAllyAppConfig );
PtaAppConfig.appShortName = "pta";
PtaAppConfig.appName = "PTA Ally";
PtaAppConfig.appNameLegal = "PTA Ally™";
PtaAppConfig.baseTld = "ptaally.org";
PtaAppConfig.baseUrl = "https://ptaally.org/";
PtaAppConfig.isChtnSite = false;
PtaAppConfig.homeName = "Home";
PtaAppConfig.memberTypeLabel = "Member";
PtaAppConfig.menu = [
    new Ally.RoutePath_v3( { path: "Home", templateHtml: "<chtn-home></chtn-home>", menuTitle: "Home" } ),
    new Ally.RoutePath_v3( { path: "Info/Docs", templateHtml: "<association-info></association-info>", menuTitle: "Documents & Info" } ),
    new Ally.RoutePath_v3( { path: "Info/:viewName", templateHtml: "<association-info></association-info>" } ),
    new Ally.RoutePath_v3( { path: "Logbook", templateHtml: "<logbook-page></logbook-page>" } ),
    new Ally.RoutePath_v3( { path: "Calendar", templateHtml: "<logbook-page></logbook-page>", menuTitle: "Calendar" }),
    //new Ally.RoutePath_v3( { path: "Map", templateHtml: "<chtn-map></chtn-map>", menuTitle: "Map" } ),
    new Ally.RoutePath_v3( { path: "BuildingResidents", templateHtml: "<group-members></group-members>", menuTitle: "Members" } ),
    new Ally.RoutePath_v3( { path: "Committee/:committeeId/:viewName", templateHtml: "<committee-parent></committee-parent>" } ),

    new Ally.RoutePath_v3( { path: "ForgotPassword", templateHtml: "<forgot-password></forgot-password>", menuTitle: null, role: Role_All } ),
    new Ally.RoutePath_v3( { path: "Login", templateHtml: "<login-page></login-page>", menuTitle: null, role: Role_All } ),
    new Ally.RoutePath_v3( { path: "Help", templateHtml: "<help-form></help-form>", menuTitle: null, role: Role_All } ),
    new Ally.RoutePath_v3( { path: "MemberSignUp", templateHtml: "<pending-member-sign-up></pending-member-sign-up>", menuTitle: null, role: Role_All } ),

    new Ally.RoutePath_v3( { path: "MyProfile", templateHtml: "<my-profile></my-profile>" } ),
    new Ally.RoutePath_v3( { path: "ManageResidents", templateHtml: "<manage-residents></manage-residents>", menuTitle: "Members", role: Role_Manager } ),
    new Ally.RoutePath_v3( { path: "ManageCommittees", templateHtml: "<manage-committees></manage-committees>", menuTitle: "Committees", role: Role_Manager } ),
    new Ally.RoutePath_v3( { path: "ManagePolls", templateHtml: "<manage-polls></manage-polls>", menuTitle: "Polls/Voting", role: Role_Manager } ),
    //new Ally.RoutePath_v3( { path: "ManagePayments", templateHtml: "<manage-payments></manage-payments>", menuTitle: "Online Payments", role: Role_Manager } ),
    new Ally.RoutePath_v3( { path: "AssessmentHistory", templateHtml: "<assessment-history></assessment-history>", menuTitle: "Membership Dues History", role: Role_Manager } ),
    new Ally.RoutePath_v3( { path: "Settings", templateHtml: "<chtn-settings></chtn-settings>", menuTitle: "Settings", role: Role_Manager } ),
    
    new Ally.RoutePath_v3( { path: "Admin/ManageGroups", templateHtml: "<manage-groups></manage-groups>", menuTitle: "All Groups", role: Role_Admin } ),
    new Ally.RoutePath_v3( { path: "Admin/ViewActivityLog", templateHtml: "<view-activity-log></view-activity-log>", menuTitle: "Activity Log", role: Role_Admin } ),
    new Ally.RoutePath_v3( { path: "Admin/ManageAddressPolys", templateHtml: "<manage-address-polys></manage-address-polys>", menuTitle: "View Groups on Map", role: Role_Admin } ),
    new Ally.RoutePath_v3( { path: "PtaSignUp", templateHtml: "<neighbor-sign-up></neighbor-sign-up>", role: Role_All } )
];


// eslint-disable-next-line no-var
var AppConfig: Ally.AppConfigInfo = CondoAllyAppConfig; // 

let lowerDomain = document.domain.toLowerCase();

if( !HtmlUtil.isNullOrWhitespace( OverrideOriginalUrl ) || lowerDomain === "localhost" )
    lowerDomain = OverrideOriginalUrl!;

if( !lowerDomain )
    console.log( "Unable to find domain, make sure to set OverrideBaseApiPath and OverrideOriginalUrl at the top of ally-app.ts" );

if( lowerDomain.indexOf( "condo" ) !== -1 )
    AppConfig = CondoAllyAppConfig;
//else if( lowerDomain.indexOf( "watchally" ) !== -1 )
//    AppConfig = WatchAppConfig;
//else if( lowerDomain.indexOf( "serviceally" ) !== -1 )
//    AppConfig = ServiceAppConfig;
else if( lowerDomain.indexOf( "homeally" ) !== -1
    || lowerDomain.indexOf( "helloathome" ) !== -1 )
    AppConfig = HomeAppConfig;
else if( lowerDomain.indexOf( "hoa" ) !== -1 )
    AppConfig = HOAAppConfig;
else if( lowerDomain.indexOf( "neighborhoodally" ) !== -1
    || lowerDomain.indexOf( "helloneighborhood" ) !== -1)
    AppConfig = NeighborhoodAppConfig;
else if( lowerDomain.indexOf( "chicagoblock" ) !== -1
    || lowerDomain.indexOf( "blockclub" ) !== -1 )
    AppConfig = BlockClubAppConfig;
else if( lowerDomain.indexOf( "ptaally" ) !== -1 )
    AppConfig = PtaAppConfig;
else if( lowerDomain.indexOf( "rnoally" ) !== -1 )
    AppConfig = RnoAppConfig;
else if( lowerDomain.indexOf( "neighborally" ) !== -1 )
    AppConfig = NeighborAppConfig;
else
{
    console.log( "Unknown ally app" );
    AppConfig = CondoAllyAppConfig;
}

// No changes should be made to the config object
// https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/Object/freeze
// Commented out because this appears to break route navigation. I'm wondering if AngularJS's
// router is trying to modify something on the controller object on the menu items.
// Object.freeze( AppConfig );

// This is redundant due to how JS works, but we have it anyway to prevent confusion
(<any>window).AppConfig = AppConfig;



// Set the browser title
document.title = AppConfig.appName;
