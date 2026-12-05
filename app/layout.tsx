import type {ReactNode} from 'react';
import type {Metadata} from 'next';
import {LanguageProvider} from '../components/LanguageProvider';
import {PageScaffold} from '../components/SiteShell';
import '@fontsource/poppins/latin-400.css';
import '@fontsource/poppins/latin-500.css';
import '@fontsource/poppins/latin-600.css';
import '@fontsource/poppins/latin-700.css';
import '@fontsource/poppins/latin-ext-400.css';
import '@fontsource/poppins/latin-ext-500.css';
import '@fontsource/poppins/latin-ext-600.css';
import '@fontsource/poppins/latin-ext-700.css';
import './globals.css';
import './design.css';
export const metadata:Metadata={metadataBase:new URL('https://cappadociatourbooking.com'),title:'Cappadocia Tour Booking | Balloon Flights, Day Tours & Activities',description:'Hot air balloon flights, guided day tours and activities in Cappadocia from a licensed local travel agency in Göreme. Price and availability are confirmed before booking.',robots:{index:false,follow:true}};
export default function RootLayout({children}:{children:ReactNode}){return <html lang="tr"><body><LanguageProvider><PageScaffold>{children}</PageScaffold></LanguageProvider></body></html>}
