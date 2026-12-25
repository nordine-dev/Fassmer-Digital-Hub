import Field from '../ui/Field.jsx';

export default function UserFields({ form }) {
  return (
    <>
      <Field label="Name" maxLength={80} {...form.field('name')} />
      <Field label="E-Mail-Adresse" type="email" maxLength={254} {...form.field('email')} />
      <Field label="Position" maxLength={80} {...form.field('jobTitle')} />
      <Field label="Telefon" type="tel" maxLength={40} {...form.field('phone')} />
    </>
  );
}
