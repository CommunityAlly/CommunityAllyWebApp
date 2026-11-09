declare class HtmlUtil
{
    //TODO Move all of these to HtmlUtil2 then rename HtmlUtil2 to HtmlUtil
    static isNullOrWhitespace( str: string | null | undefined ): boolean;
    static GetQueryStringParameter( parameterName: string ): string;
    // Get a substring up to the occurance of a character
    static getStringUpToFirst( str: string, endChar: string ): string;
    static geocodeAddress( oneLineAddress: string, callback: ( results: google.maps.GeocoderResult[], status: google.maps.GeocoderStatus ) => void ): void;
    static getSubdomain( host?: string ): string;
    static startsWith( testString: string, testPrefix: string ): boolean;
    static endsWith( testString: string, testSuffix: string ): boolean;
    static isLocalStorageAllowed(): boolean;
    static isNumericString( testString: string ): boolean;
    /**
     * Test if an object is a string, if it is not empty, and if it's not "null"
     */
    static isValidString( str: string ): boolean;
    static uiGridFixScroll(): void;
}


// eslint-disable-next-line @typescript-eslint/no-unused-vars
namespace Ally
{
    export class HtmlUtil2
    {
        // Matches YYYY-MM-ddThh:mm:ss.sssZ where .sss is optional
        //"2018-03-12T22:00:33"
        static readonly iso8601RegEx = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(\.\d+)?Z$/;
        //static dotNetTimeRegEx = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}$/;

        // Not sure how the Community Ally server differs from other .Net WebAPI apps, but this
        // regex is needed for the dates that come down
        static readonly dotNetTimeRegEx2 = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}(?:\.\d+)?Z?$/;

        static readonly NoTinyMceErrorMsg = "It appears the TinyMCE rich text editor failed to initialize. Please try refreshing the page. If the problem persists, TinyMCE may be down and you'll need to wait until it's up and running again.";


        static convertStringsToDates( obj: any ): void
        {
            if( $.isArray( obj ) )
            {
                HtmlUtil2.convertDatesFromArray( obj );
            }

            if( HtmlUtil2.isObject( obj ) )
            {
                // Recursively evaluate nested objects
                for( const curPropName in obj )
                {
                    const value = obj[curPropName];

                    if( HtmlUtil2.isObject( value ) )
                    {
                        HtmlUtil2.convertStringsToDates( value );
                    }
                    else if( $.isArray( value ) )
                    {
                        HtmlUtil2.convertDatesFromArray( value );
                    }
                    else if( HtmlUtil2.isString( value ) && value.length > 10 && HtmlUtil2.dotNetTimeRegEx2.test( value ) )
                    {
                        //If it is a string of the expected form convert to date
                        let parsedDate;
                        if( HtmlUtil.endsWith( curPropName, "_UTC" )
                            || HtmlUtil.endsWith( curPropName, "Utc" ) )
                        {
                            parsedDate = HtmlUtil2.serverUtcDateToLocal( value );
                        }
                        else
                            parsedDate = new Date( value );

                        obj[curPropName] = parsedDate;
                    }
                }
            }
        }

        static convertDatesFromArray( array: any[] ): void
        {
            for( let i = 0; i < array.length; i++ )
            {
                const value = array[i];

                if( HtmlUtil2.isObject( value ) )
                {
                    HtmlUtil2.convertStringsToDates( value );
                }
                else if( HtmlUtil2.isString( value ) && HtmlUtil2.iso8601RegEx.test( value ) )
                {
                    array[i] = new Date( value );
                }
            }
        }


        static isObject( value: any ): boolean
        {
            return Object.prototype.toString.call( value ) === "[object Object]";
        }


        static isString( value: any ): boolean
        {
            return Object.prototype.toString.call( value ) === "[object String]";
        }


        /// Test if an object is a string, if it is not empty, and if it's not "null"
        static isValidString( str: any ): boolean
        {
            if( !str || typeof ( str ) !== "string" )
                return false;

            if( str === "null" )
                return false;

            return str.length > 0;
        }


        // Convert a UTC date string from the server to a local date object
        static serverUtcDateToLocal( dbString: any ): Date
        {
            if( typeof dbString !== "string" )
                return dbString;

            if( HtmlUtil.isNullOrWhitespace( dbString ) )
                return null;

            return moment.utc( dbString ).toDate();
        }


        static showTooltip( element: any, text: string ): void
        {
            $( element ).qtip( {
                style: {
                    classes: 'qtip-light qtip-shadow'
                },
                position: {
                    my: "leftMiddle",
                    at: "rightMiddle"
                },
                content: { text: text },
                events: {
                    hide: function( e: any )
                    {
                        $( e.originalEvent.currentTarget ).qtip( "destroy" );
                    }
                }
            } );

            $( element ).qtip( "show" );
        }


        static removeNonAlphanumeric( str: string )
        {
            return str.replace( /\W/g, '' );
        }


        /** Download a CSV string as a file */
        static downloadCsv( csvText: string, downloadFileName: string ): void
        {
            HtmlUtil2.downloadFile( csvText, downloadFileName, "text/csv" );
        }


        /** Download a XML string as a file */
        static downloadXml( xmlText: string, downloadFileName: string ): void
        {
            HtmlUtil2.downloadFile( xmlText, downloadFileName, "text/xml" );
        }


        /** Download a string as a file */
        static downloadFile( fileContents: string, downloadFileName: string, contentType: string ): void
        {
            if( typeof ( Blob ) !== "undefined" )
            {
                const a = document.createElement( "a" );
                document.body.appendChild( a );
                a.style.display = "none";

                const blob = new Blob( [fileContents], { type: contentType } );
                const url = window.URL.createObjectURL( blob );

                a.href = url;
                a.download = downloadFileName;
                a.click();
                window.URL.revokeObjectURL( url );
            }
            else
            {

                const wrappedFileDataString = "data:" + contentType + ";charset=utf-8," + fileContents;

                const encodedFileDataUri = encodeURI( wrappedFileDataString );

                const downloadLink = document.createElement( "a" );
                downloadLink.setAttribute( "href", encodedFileDataUri );
                downloadLink.setAttribute( "download", downloadFileName );
                document.body.appendChild( downloadLink );

                downloadLink.click(); // This will download the file

                setTimeout( function() { document.body.removeChild( downloadLink ); }, 500 );
            }
        }


        /** Determine if a string starts with a numeric string */
        static startsWithNumber( testString: string, shouldTrim: boolean = true ): boolean
        {
            if( HtmlUtil.isNullOrWhitespace( testString ) )
                return false;

            if( shouldTrim )
                testString = testString.trim();

            let firstWhitespaceIndex = testString.search( /[\s,]/ ); // Find the first whitespace or comma

            // If no whitespace was found then test the whole string
            if( firstWhitespaceIndex === -1 )
                firstWhitespaceIndex = testString.length;

            testString = testString.substring( 0, firstWhitespaceIndex );

            return HtmlUtil.isNumericString( testString );
        }


        /** Determine if a string ends with a numeric string */
        static endsWithNumber( testString: string, shouldTrim: boolean = true ): boolean
        {
            if( HtmlUtil.isNullOrWhitespace( testString ) )
                return false;

            if( shouldTrim )
                testString = testString.trim();

            return /[0-9]+$/.test( testString );
        }


        /** Get the number at the end of a string, null if the string doesn't end with a number */
        static getNumberAtEnd( testString: string )
        {
            if( HtmlUtil2.endsWithNumber( testString ) )
                return parseInt( testString.match( /[0-9]+$/ )[0] );

            return null;
        }


        /** Get the number at the start of a string, null if the string doesn't start with a number */
        static getNumberAtStart( testString: string )
        {
            if( HtmlUtil2.startsWithNumber( testString ) )
                return parseInt( testString.match( /^[0-9]+/ )[0] );

            return null;
        }


        static isAndroid(): boolean
        {
            const ua = navigator.userAgent.toLowerCase();
            return ua.indexOf( "android" ) > -1;
        }

        // From https://stackoverflow.com/questions/400212/how-do-i-copy-to-the-clipboard-in-javascript
        static copyTextToClipboard( text: string ): boolean
        {
            const textArea = document.createElement( "textarea" );

            //
            // *** This styling is an extra step which is likely not required. ***
            //
            // Why is it here? To ensure:
            // 1. the element is able to have focus and selection.
            // 2. if the element was to flash render it has minimal visual impact.
            // 3. less flakyness with selection and copying which **might** occur if
            //    the textarea element is not visible.
            //
            // The likelihood is the element won't even render, not even a
            // flash, so some of these are just precautions. However in
            // Internet Explorer the element is visible whilst the popup
            // box asking the user for permission for the web page to
            // copy to the clipboard.
            //

            // Place in the top-left corner of screen regardless of scroll position.
            textArea.style.position = "fixed";
            textArea.style.top = "0";
            textArea.style.left = "0";

            // Ensure it has a small width and height. Setting to 1px / 1em
            // doesn't work as this gives a negative w/h on some browsers.
            textArea.style.width = "2em";
            textArea.style.height = "2em";

            // We don"t need padding, reducing the size if it does flash render.
            textArea.style.padding = "0";

            // Clean up any borders.
            textArea.style.border = "none";
            textArea.style.outline = "none";
            textArea.style.boxShadow = "none";

            // Avoid flash of the white box if rendered for any reason.
            textArea.style.background = "transparent";

            textArea.value = text;

            document.body.appendChild( textArea );
            textArea.focus();
            textArea.select();

            let didCopy = false;
            try
            {
                const successful = document.execCommand( "copy" );
                const msg = successful ? "successful" : "unsuccessful";
                console.log( "Copying text command was " + msg );

                didCopy = successful;
            }
            catch( err )
            {
                console.log( "Oops, unable to copy", err );
            }

            document.body.removeChild( textArea );

            return didCopy;
        }


        static smartSortStreetAddresses( homeList: any[], namePropName: string ): any[]
        {
            if( !homeList || homeList.length === 0 )
                return homeList;

            // If all homes have a numeric name then lets sort numerically
            const shouldUseNumericNames = _.every( homeList, u => HtmlUtil.isNumericString( u[namePropName] ) );
            if( shouldUseNumericNames )
                return _.sortBy( homeList, u => +u[namePropName] );

            // If all homes share the same suffix then sort by only the first part, if numeric
            const firstHomeName: string = homeList[0][namePropName];
            const firstSuffix = firstHomeName.substr( firstHomeName.indexOf( " " ) );
            const allHaveNumericPrefix = _.every( homeList, u => HtmlUtil2.startsWithNumber( u[namePropName] ) );
            const allHaveSameSuffix = _.every( homeList, u => HtmlUtil.endsWith( u[namePropName], firstSuffix ) );

            if( allHaveNumericPrefix && allHaveSameSuffix )
                return _.sortBy( homeList, u => parseInt( u[namePropName].substr( 0, u[namePropName].indexOf( " " ) ) ) );

            // And the flip, if all names start with the same string "Unit #" and end with a number, sort by that number
            const firstNumberIndex = firstHomeName.search( /[0-9]/ );
            if( firstNumberIndex >= 0 )
            {
                const firstPrefix = firstHomeName.substr( 0, firstNumberIndex );
                const allHaveSamePrefix = _.every( homeList, u => HtmlUtil.startsWith( u[namePropName], firstPrefix ) );
                const allEndWithNumber = _.every( homeList, u => HtmlUtil2.endsWithNumber( u[namePropName] ) );

                if( allHaveSamePrefix && allEndWithNumber )
                    return _.sortBy( homeList, u => HtmlUtil2.getNumberAtEnd( u[namePropName] ) );
            }

            // If all units start with a number and end with a string (Like,
            // 123 Elm St) then first sort by the street, then number
            if( allHaveNumericPrefix )
            {
                const sortByStreet = ( s1: string, s2: string ): number =>
                {
                    const suffix1 = getAfterNumber( s1 );
                    const suffix2 = getAfterNumber( s2 );

                    if( suffix1 === suffix2 )
                    {
                        const num1 = parseInt( s1.substr( 0, s1.search( /\s/ ) ) );
                        const num2 = parseInt( s2.substr( 0, s2.search( /\s/ ) ) );

                        return num1 - num2;
                    }

                    return suffix1.localeCompare( suffix2 );
                };

                const getAfterNumber = ( str: string ) => str.substring( str.search( /\s/ ) + 1 );

                return homeList.sort( ( h1, h2 ) => sortByStreet( h1[namePropName], h2[namePropName] ) );
                //return _.sortBy( homeList, u => [getAfterNumber( u[namePropName] ), parseInt( u[namePropName].substr( 0, u[namePropName].search( /\s/ ) ) )] );
            }

            let firstPrefix: string = null;
            if( firstHomeName.includes( " " ) )
                firstPrefix = firstHomeName.substr( 0, firstHomeName.indexOf( " " ) + 1 ); // +1 to include the space
            if( firstPrefix )
            {
                const allHaveSamePrefix = _.every( homeList, u => HtmlUtil.startsWith( u[namePropName], firstPrefix ) );
                if( allHaveSamePrefix )
                {
                    const allHaveNumAfterPrefix = _.every( homeList, u => HtmlUtil2.startsWithNumber( ( u[namePropName] as string ).substr( firstPrefix.length ) ) );
                    if( allHaveNumAfterPrefix )
                    {
                        return _.sortBy( homeList, u => HtmlUtil2.getNumberAtStart( ( u[namePropName] as string ).substr( firstPrefix.length ) ) );
                    }
                }
            }

            return _.sortBy( homeList, u => ( u[namePropName] as string || "" ).toLowerCase() );
        }


        /**
         * Resize a base 64 image. From https://stackoverflow.com/a/63348962/10315651
         * @param {String} base64 - The base64 string (must include MIME type)
         * @param {Number} newWidth - The width of the image in pixels
         * @param {Number} newHeight - The height of the image in pixels
         */
        static resizeBase64Img( base64: string, newWidth: number, newHeight: number )
        {
            return new Promise( ( resolve, reject ) =>
            {
                const canvas = document.createElement( "canvas" );
                canvas.width = newWidth;
                canvas.height = newHeight;
                const context = canvas.getContext( "2d" );
                const image = document.createElement( "img" );
                image.onload = function()
                {
                    context.drawImage( image, 0, 0, image.width, image.height, 0, 0, newWidth, newHeight );
                    resolve( canvas.toDataURL() );
                };
                image.onerror = function()
                {
                    reject();
                };
                image.src = base64;
            } );
        }


        /**
         * Resize an image
         * @param {HTMLImageElement} image - The image to resize
         * @param {Number} newWidth - The width of the image in pixels
         * @param {Number} newHeight - The height of the image in pixels
         */
        static resizeFromImg( image: HTMLImageElement, newWidth: number, newHeight: number )
        {
            return new Promise( ( resolve ) =>
            {
                const canvas = document.createElement( "canvas" );
                canvas.width = newWidth;
                canvas.height = newHeight;
                const context = canvas.getContext( "2d" );
                
                context.scale( newWidth / image.width, newHeight / image.height );
                context.drawImage( image, 0, 0 );

                resolve( canvas.toDataURL() );
            } );
        }


        /**
         * Resize an image and output a blob
         * @param {HTMLImageElement} image - The image to resize
         * @param {Number} newWidth - The width of the image in pixels
         * @param {Number} newHeight - The height of the image in pixels
         */
        static resizeFromImgToBlob( image: HTMLImageElement, newWidth: number, newHeight: number, mimeType: string = "image/jpeg" )
        {
            return new Promise( ( resolve ) =>
            {
                const canvas = document.createElement( "canvas" );
                canvas.width = newWidth;
                canvas.height = newHeight;
                const context = canvas.getContext( "2d" );

                context.drawImage( image, 0, 0, image.width, image.height, 0, 0, newWidth, newHeight );

                canvas.toBlob( ( blob ) =>
                {
                    resolve( blob );
                }, mimeType, 0.75 );
            } );
        }


        static initTinyMce( elemId: string = "tiny-mce-editor", heightPixels: number = 400, overrideOptions: any = null ): Promise<ITinyMce>
        {
            const mcePromise = new Promise<ITinyMce>( ( resolve ) =>
            {
                const loadRtes = () =>
                {
                    // This can happen if TinyMCE is down
                    if( typeof ( tinymce ) === "undefined" )
                    {
                        resolve( null );
                        return;
                    }

                    tinymce.remove();

                    const menubar = ( overrideOptions && overrideOptions.menubar !== undefined ) ? overrideOptions.menubar : "edit insert format table";
                    const toolbar = ( overrideOptions && overrideOptions.toolbar !== undefined ) ? overrideOptions.toolbar : "styleselect | bold italic underline | alignleft aligncenter alignright alignjustify | bullist numlist outdent indent | link image | checklist code formatpainter table";
                    const autoFocusElemId = ( overrideOptions && overrideOptions.toolbar !== undefined ) ? overrideOptions.autoFocusElemId : undefined;

                    tinymce.init( {
                        selector: '#' + elemId,
                        auto_focus: autoFocusElemId,
                        statusbar: true,
                        elementpath: false,
                        wordcount: true,
                        resize: true,
                        menubar,
                        //plugins: 'a11ychecker advcode casechange export formatpainter image editimage linkchecker autolink lists checklist media mediaembed pageembed permanentpen powerpaste table advtable tableofcontents tinycomments tinymcespellchecker',
                        plugins: 'image link autolink lists media table code',
                        //toolbar: 'a11ycheck addcomment showcomments casechange checklist code export formatpainter image editimage pageembed permanentpen table tableofcontents',
                        toolbar,
                        //toolbar_mode: 'floating',
                        //tinycomments_mode: 'embedded',
                        //tinycomments_author: 'Author name',
                        height: heightPixels,
                        file_picker_types: 'image',
                        promotion: false,
                        branding: true,
                        image_description: false,
                        sandbox_iframes: false,
                        file_picker_callback: function( cb: any )
                        {
                            const input = document.createElement( 'input' );
                            input.setAttribute( 'type', 'file' );
                            input.setAttribute( 'accept', 'image/*' );

                            /*
                              Note: In modern browsers input[type="file"] is functional without
                              even adding it to the DOM, but that might not be the case in some older
                              or quirky browsers like IE, so you might want to add it to the DOM
                              just in case, and visually hide it. And do not forget do remove it
                              once you do not need it anymore.
                            */

                            input.onchange = function( evt: any )
                            {
                                // debugger; // This code gets called on uploaded file selection
                                const selectedFile: File = evt.target.files[0];

                                const reader = new FileReader();
                                reader.onload = function(fileObject)
                                {                                    
                                    /*
                                      Note: Now we need to register the blob in TinyMCEs image blob
                                      registry. In the next release this part hopefully won't be
                                      necessary, as we are looking to handle it internally.
                                    */
                                    const newBlobId = 'blobid' + ( new Date() ).getTime();
                                    const blobCache = tinymce.activeEditor.editorUpload.blobCache;
                                    const base64 = ( reader.result as string ).split( ',' )[1];
                                    //console.log( "Image base64 size: " + base64.length );

                                    // If the image is larger than 1MB, let's downsize
                                    const OneMB = 1024 * 1024;
                                    if( base64.length > OneMB )
                                    {
                                        const tempImage = new Image();

                                        tempImage.onload = function()
                                        {
                                            // access image size here 
                                            //console.log( "image width", tempImage.width );

                                            // Resize so the largest edge is 1k pixels
                                            const xScalar = 1000 / tempImage.width;
                                            const yScalar = 1000 / tempImage.height;
                                            let imageScalar = xScalar;
                                            if( yScalar < xScalar )
                                                imageScalar = yScalar;

                                            HtmlUtil2.resizeFromImgToBlob( tempImage, Math.round( tempImage.width * imageScalar ), Math.round( tempImage.height * imageScalar ), selectedFile.type ).then( ( resizedBlob: Blob ) =>
                                            {
                                                //console.log( "Resized image base64 size: " + resizedBlob.size );

                                                //const resizedTempImage = new Image();

                                                //resizedTempImage.onload = function()
                                                //{
                                                //    //console.log( "resized image width", resizedTempImage.width );

                                                //    var resizedReader = new FileReader();
                                                //    resizedReader.readAsDataURL( resizedBlob );
                                                //    resizedReader.onloadend = function()
                                                //    {
                                                //        const resizedFile = new File( [resizedBlob], selectedFile.name, resizedBlob )

                                                //        const resizedBase64 = ( resizedReader.result as string ).split( ',' )[1];

                                                //        const blobInfo = blobCache.create( newBlobId, resizedFile, resizedBase64 );
                                                //        blobCache.add( blobInfo );

                                                //        /* call the callback and populate the Title field with the file name */
                                                //        cb( blobInfo.blobUri(), { title: selectedFile.name } );
                                                //    }
                                                //};

                                                //var resizedImgUrl = URL.createObjectURL( resizedBlob );
                                                //resizedTempImage.src = resizedImgUrl;

                                                const resizedReader = new FileReader();
                                                resizedReader.readAsDataURL( resizedBlob );
                                                resizedReader.onloadend = function()
                                                {
                                                    const resizedFileObject = new File( [resizedBlob], selectedFile.name, resizedBlob )

                                                    const resizedBase64 = ( resizedReader.result as string ).split( ',' )[1];

                                                    const blobInfo = blobCache.create( newBlobId, resizedFileObject, resizedBase64 );
                                                    blobCache.add( blobInfo );

                                                    /* call the callback and populate the Title field with the file name */
                                                    cb( blobInfo.blobUri(), { title: selectedFile.name } );
                                                }                                                
                                            } );
                                        };

                                        tempImage.src = fileObject.target.result as string;
                                    }
                                    else
                                    {
                                        const blobInfo = blobCache.create( newBlobId, selectedFile, base64 );
                                        blobCache.add( blobInfo );

                                        /* call the callback and populate the Title field with the file name */
                                        cb( blobInfo.blobUri(), { title: selectedFile.name } );
                                    }
                                };

                                reader.readAsDataURL( selectedFile );
                            };

                            input.click();
                        },
                    } ).then( ( e: any ) =>
                    {
                        resolve( e[0] as ITinyMce );
                    } );
                };

                // Need to delay a bit for TinyMCE to load in case the user is started from a fresh
                // page reload
                setTimeout( () =>
                {
                    if( typeof ( tinymce ) === "undefined" )
                        setTimeout( () => loadRtes(), 400 );
                    else
                        loadRtes();
                }, 100 );
            } );

            return mcePromise;
        }


        /**
         * Get the icon for a file
         * @param fileName The full path, file name, extension, or extension with dot
         * @returns A path to the image file for this type
         */
        static getFileIcon( fileName: string )
        {
            if( !fileName )
                fileName = "";

            const extension = fileName.split( '.' ).pop().toLowerCase();
            let imagePath = null;

            switch( extension )
            {
                case "pdf":
                    imagePath = "PdfIcon.png";
                    break;

                case "doc":
                case "docx":
                    imagePath = "WordIcon.png";
                    break;

                case "xls":
                case "xlsx":
                    imagePath = "ExcelIcon.png";
                    break;

                case "ppt":
                case "pptx":
                    imagePath = "PptxIcon.png";
                    break;

                case "jpeg":
                case "jpe":
                case "jpg":
                case "png":
                case "bmp":
                    imagePath = "ImageIcon.png";
                    break;

                case "zip":
                    imagePath = "ZipIcon.png";
                    break;

                case "txt":
                    imagePath = "TxtIcon.png";
                    break;

                case "mp4":
                    imagePath = "Mp4Icon.png";
                    break;

                default:
                    imagePath = "GenericFileIcon.png";
                    break;
            }

            return "/assets/images/FileIcons/" + imagePath;
        }


        static getStripeFeeInfo( paymentAmount: number, payerPaysFee: boolean, isPremiumPlanActive: boolean )
        {
            let feeAmount: number;
            let totalAmountPaid: number;
            let groupReceives: number;
            let payerFee: number;
            const StripeAchFeePercent = 0.008;
            const StripeMaxFee = 5;

            if( payerPaysFee )
            {
                groupReceives = paymentAmount;

                // dwollaFeePercent is in display percent, so 0.8 = 0.8% = 0.008 scalar
                // So we only need to divide by 100 to get our rounded fee
                totalAmountPaid = paymentAmount / ( 1 - StripeAchFeePercent );
                feeAmount = totalAmountPaid - paymentAmount;
                //paymentAmount = totalAmountPaid - paymentAmount;

                // Cap the fee at $5 for premium, $10 for free plan groups
                const MaxFeeAmount = 5;
                const useMaxFee = feeAmount > MaxFeeAmount;
                if( useMaxFee )
                {
                    feeAmount = MaxFeeAmount;
                    totalAmountPaid = paymentAmount + feeAmount;
                }

                // On the free plan there's an additional fee
                if( !isPremiumPlanActive )
                {
                    if( useMaxFee )
                        totalAmountPaid = paymentAmount + ( MaxFeeAmount * 2 );
                    else
                        totalAmountPaid = totalAmountPaid / ( 1 - StripeAchFeePercent );

                    feeAmount = totalAmountPaid - paymentAmount;

                    // This can happen at $618.12-$620.61
                    //console.log( "feeAmount", feeAmount );
                    if( feeAmount > MaxFeeAmount * 2 )
                        feeAmount = MaxFeeAmount * 2;
                }

                payerFee = feeAmount;
            }
            // Otherwise the group pays the fee
            else
            {
                totalAmountPaid = paymentAmount;
                payerFee = 0;

                feeAmount = paymentAmount * StripeAchFeePercent;
                
                // On the free plan, add 0.8% app fee and track total 1.6% fee
                if( !isPremiumPlanActive )
                    feeAmount *= 2;

                const maxFee = isPremiumPlanActive ? StripeMaxFee : ( StripeMaxFee * 2 );
                if( feeAmount > maxFee )
                    feeAmount = maxFee;

                groupReceives = paymentAmount - feeAmount;
            }

            return {
                totalAmountPaid,
                feeAmount,
                groupReceives,
                payerFee
            };
        }


        static globalRedirect( path: string )
        {
            // Here for debugging
            //debugger;
            window.location.href = path;
        }


        static getCssRule( ruleName: string ): CSSStyleRule | null
        {
            //console.log( "In getCssRule", ruleName );

            ruleName = ruleName.toLowerCase();
            let result: CSSStyleRule = null;
            const find = Array.prototype.find;

            find.call( document.styleSheets, ( styleSheet: CSSStyleSheet ) =>
            {
                try
                {
                    result = find.call( styleSheet.cssRules, ( cssRule: CSSRule ) =>
                    {
                        return cssRule instanceof CSSStyleRule
                            && cssRule.selectorText.toLowerCase() == ruleName;
                    } );
                }
                catch { } // Just suppress for now
                
                return result != null;
            } );

            return result;
        }


        static getAllCssRules( ruleName: string ): CSSStyleRule[]
        {
            //console.log( "In getAllCssRules", ruleName );

            ruleName = ruleName.toLowerCase();
            const foundRules: CSSStyleRule[] = [];
            
            for( let i = 0; i < document.styleSheets.length; ++i )
            {
                const curSheet = document.styleSheets[i];
                let curSheetMatchingRules: CSSStyleRule[];

                try
                {
                    curSheetMatchingRules = Array.prototype.filter.call( curSheet.cssRules, ( cssRule: CSSRule ) =>
                    {
                        return cssRule instanceof CSSStyleRule
                            && cssRule.selectorText.toLowerCase() == ruleName;
                    } );
                }
                catch
                {
                    curSheetMatchingRules = [];
                }

                foundRules.push( ...curSheetMatchingRules );
            }
            
            return foundRules;
        }


        static stripNonAlphanumeric( input: string )
        {
            input = ( input || "" ).trim();
            input = input.replace( /[^0-9a-zA-Z]/gi, '' ); // Remove non-alphanumeric+dash

            return input;
        }


        static isOnMobileDevice()
        {
            return /Mobi|Android|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test( navigator.userAgent );
        }


        // Get clean semantic HTML from a Quill editor. There's currently a known issue where all
        // spaces become nonbreaking spaces (nbsp;)
        // https://github.com/slab/quill/issues/4535
        static getSemanticHTML( quillEditor: any ): string
        {
            if( !quillEditor )
                return null;

            let html = quillEditor.getSemanticHTML();
            if( !html )
                return null;

            // Replace &nbsp; with regular spaces
            html = html.replace( /&nbsp;/gi, " " );
            return html;
        }


        static hookupGridStateSaving( gridApi: uiGrid.IGridApiOf<any>, storageKey: string )
        {
            if( !gridApi || !storageKey )
                return;

            // Wait a bit to hook up until the page finishes loading
            window.setTimeout( () => HtmlUtil2.hookupGridStateSaving_internal( gridApi, storageKey ), 50 );
        }


        private static hookupGridStateSaving_internal( gridApi: uiGrid.IGridApiOf<any>, storageKey: string )
        {
            //console.log( "In hookupGridStateSaving_internal for key:", storageKey );

            // The method to store the grid state to localStorage
            const saveState = () =>
            {
                //console.log( "hookupGridStateSaving_internal saving state" );

                const gridState = gridApi.saveState.save();
                if( gridState )
                    window.localStorage[storageKey] = JSON.stringify( gridState );
            }

            const $scope: any = null;

            const gridStateJson = window.localStorage[storageKey];
            if( HtmlUtil.isValidString( gridStateJson ) )
            {
                const gridState = JSON.parse( gridStateJson );
                if( typeof ( gridState ) === "object" )
                    gridApi.saveState.restore( $scope, gridState );
            }

            // Don't save the filter state, just the grid state
            gridApi.grid.clearAllFilters( true, true, false );

            // Hook up the event handlers to save the state when it changes
            // http://stackoverflow.com/questions/32346341/angular-ui-grid-save-and-restore-state
            if( gridApi.colMovable )
                gridApi.colMovable.on.columnPositionChanged( $scope, saveState );

            if( gridApi.colResizable )
                gridApi.colResizable.on.columnSizeChanged( $scope, saveState );

            if( gridApi.grouping )
            {
                gridApi.grouping.on.aggregationChanged( $scope, saveState );
                gridApi.grouping.on.groupingChanged( $scope, saveState );
            }

            gridApi.core.on.columnVisibilityChanged( $scope, saveState );
            gridApi.core.on.filterChanged( $scope, saveState );
            gridApi.core.on.sortChanged( $scope, saveState );
        }
    }


    /**
     * Represents an exception returned from an API endpoint
     */
    export interface ExceptionResult
    {
        exceptionMessage: string;
        overrideStatusCode: number;
    }


    export interface ITinyMce
    {
        getContent(options?:any): string;
        setContent( v: string ): void;
        on( eventName: string, listener: any ): void;
        shortcuts: any;
    }
}
