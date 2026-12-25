import './globals.css';

export const metadata = {
  title: 'PeopleDesk | Employee Management',
  description: 'A simple employee management dashboard'
};

export default function RootLayout({ children }) {
  return <html lang="en"><body>{children}</body></html>;
}
