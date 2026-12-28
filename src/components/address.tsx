import { company } from '@/company';

export const Mail = ({ subject }: { subject?: string }) => (
  <a href={`mailto:${company.email}${subject ? `?subject=${encodeURIComponent(subject)}` : ''}`}>{company.email}</a>
);

export const Address = () => (
  <address className="not-italic">
    <b>{company.name}</b>
    <br />
    {company.street}
    <br />
    {company.city}
    <br />
    {company.country}
    <br />
    <Mail />
  </address>
);
