import Link from "next/link";

export default function NotFound() {
	return (
		<div className="mx-auto max-w-7xl px-8 py-16">
			<div className="flex min-h-[60vh] flex-col items-center justify-center text-center">
				{/* Error Code */}
				<div className="mb-8">
					<h1 className="text-9xl font-bold text-blue-600">404</h1>
					<div className="mt-2 text-6xl">⚡</div>
				</div>

				{/* Error Message */}
				<h2 className="mb-4 text-3xl font-bold text-gray-900">Page Not Found</h2>
				<p className="mb-8 max-w-md text-lg text-gray-600">
					Sorry, we couldn't find the page you're looking for. It might have been moved or doesn't exist.
				</p>

				{/* CTA Buttons */}
				<div className="mb-12 flex flex-wrap gap-4">
					<Link
						href="/"
						className="rounded-lg bg-blue-600 px-8 py-3 font-semibold text-white shadow-lg transition hover:bg-blue-700"
					>
						Back to Home
					</Link>
					<Link
						href="/products"
						className="rounded-lg border-2 border-blue-600 px-8 py-3 font-semibold text-blue-600 transition hover:bg-blue-50"
					>
						Browse Products
					</Link>
				</div>

				{/* Quick Links to Categories */}
				<div className="w-full max-w-4xl">
					<h3 className="mb-6 text-xl font-semibold text-gray-900">Popular Categories</h3>
					<div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
						{[
							{ name: "Mobile Phones", icon: "📱", href: "/categories/mobile-phones-mobile-technology" },
							{ name: "Computers", icon: "💻", href: "/categories/computers-laptops-workstations" },
							{ name: "Gaming", icon: "🎮", href: "/categories/gaming-esports" },
							{ name: "Smart Home", icon: "🏠", href: "/categories/smart-home-iot" },
						].map((category) => (
							<Link
								key={category.name}
								href={category.href}
								className="group rounded-lg border border-neutral-200 bg-white p-6 transition hover:border-blue-500 hover:shadow-lg"
							>
								<div className="text-4xl">{category.icon}</div>
								<h4 className="mt-4 text-lg font-semibold text-gray-900 group-hover:text-blue-600">
									{category.name}
								</h4>
								<p className="mt-1 text-sm text-gray-500">Explore now →</p>
							</Link>
						))}
					</div>
				</div>

				{/* Help Section */}
				<div className="mt-12 rounded-lg bg-neutral-50 p-6 text-center">
					<p className="text-sm text-gray-600">
						Need help?{" "}
						<Link href="/pages/contact" className="font-semibold text-blue-600 hover:underline">
							Contact our support team
						</Link>
					</p>
				</div>
			</div>
		</div>
	);
}
