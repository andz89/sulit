export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="w-full border-t py-6 text-center text-sm text-gray-500 mt-25">
      <div className="container mx-auto">
        <p>&copy; {year} My Website. All rights reserved.</p>
      </div>
    </footer>
  );
}
