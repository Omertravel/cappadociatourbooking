import type {ReactNode} from 'react';
import type {Metadata} from 'next';
import {LanguageProvider} from '../components/LanguageProvider';
import {PageScaffold} from '../components/SiteShell';
import './globals.css';
export const metadata:Metadata={metadataBase:new URL('https://cappadociatourbooking.com'),title:'cappadociatourbooking | Turkey Tour Ideas',description:'Discover itineraries around Cappadocia, Istanbul, Ephesus and Pamukkale and request a custom quote. Tour rates and inclusions require confirmation.',robots:{index:false,follow:true}};
export default function RootLayout({children}:{children:ReactNode}){return <html lang="tr"><body><LanguageProvider><PageScaffold>{children}</PageScaffold></LanguageProvider></body></html>}
