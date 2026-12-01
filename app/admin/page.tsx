import type {Metadata} from 'next';
import {AdminEnquiries} from '../../components/AdminEnquiries';
export const metadata:Metadata={title:'Teklif Yönetimi | cappadociatourbooking',robots:{index:false,follow:false}};
export default function AdminPage(){return <AdminEnquiries/>}
