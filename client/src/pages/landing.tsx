import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import Navbar from "@/components/Navbar";

export default function Landing() {
  const templateCategories = [
    {
      category: "appointments",
      icon: "fas fa-calendar-alt",
      title: "Appointment Booking",
      description: "Schedule and manage appointments with automated reminders",
      count: 8,
      color: "blue"
    },
    {
      category: "inventory", 
      icon: "fas fa-boxes",
      title: "Inventory Manager",
      description: "Track products, stock levels, and automated reordering",
      count: 12,
      color: "green"
    },
    {
      category: "contacts",
      icon: "fas fa-users", 
      title: "Contact Management",
      description: "Organize contacts with detailed profiles and interaction history",
      count: 10,
      color: "purple"
    },
    {
      category: "deals",
      icon: "fas fa-handshake",
      title: "Deals Pipeline", 
      description: "Visual sales pipeline with deal tracking and forecasting",
      count: 15,
      color: "orange"
    }
  ];

  const appointmentTemplates = [
    {
      name: "Modern Calendar",
      description: "Clean calendar interface with drag-and-drop scheduling",
      badge: "Popular",
      badgeColor: "blue"
    },
    {
      name: "Time Slot Booking", 
      description: "Professional time slot interface with availability display",
      badge: "New",
      badgeColor: "green"
    },
    {
      name: "Minimalist View",
      description: "Clean, distraction-free booking experience", 
      badge: "Classic",
      badgeColor: "gray"
    }
  ];

  const features = [
    {
      icon: "fas fa-database",
      title: "PostgreSQL Integration",
      description: "Secure, scalable database with full CRUD operations and real-time sync.",
      color: "primary"
    },
    {
      icon: "fas fa-mobile-alt", 
      title: "Mobile Responsive",
      description: "Works perfectly on all devices with touch-optimized interfaces.",
      color: "green"
    },
    {
      icon: "fas fa-upload",
      title: "Data Import/Export", 
      description: "Easy data migration with CSV, Excel, and API integration support.",
      color: "purple"
    },
    {
      icon: "fas fa-shield-alt",
      title: "Secure & Compliant",
      description: "Enterprise-grade security with role-based access and audit logs.",
      color: "orange"
    },
    {
      icon: "fas fa-chart-bar",
      title: "Advanced Analytics", 
      description: "Real-time dashboards and reports to track your business metrics.",
      color: "blue"
    },
    {
      icon: "fas fa-plug",
      title: "API Integration",
      description: "Connect with your existing tools through our robust REST API.", 
      color: "red"
    }
  ];

  const pricingPlans = [
    {
      name: "Starter",
      price: 0,
      period: "per month",
      features: [
        "Up to 100 contacts",
        "5 CRM sections", 
        "Basic templates",
        "Email support"
      ],
      buttonText: "Get Started Free",
      buttonVariant: "outline" as const,
      popular: false
    },
    {
      name: "Professional",
      price: 29,
      period: "per month", 
      features: [
        "Unlimited contacts",
        "Unlimited CRM sections",
        "Premium templates",
        "Advanced analytics",
        "Priority support"
      ],
      buttonText: "Start Free Trial",
      buttonVariant: "default" as const,
      popular: true
    },
    {
      name: "Enterprise",
      price: 99,
      period: "per month",
      features: [
        "Everything in Professional",
        "White-label solution", 
        "API access",
        "24/7 phone support",
        "Custom integrations"
      ],
      buttonText: "Contact Sales",
      buttonVariant: "outline" as const,
      popular: false
    }
  ];

  return (
    <div className="bg-slate-50 min-h-screen">
      <Navbar />
      
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-primary-50 to-white py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div>
              <h1 className="text-4xl lg:text-5xl font-bold text-slate-900 leading-tight mb-6">
                Build Your Perfect CRM in Minutes
              </h1>
              <p className="text-xl text-slate-600 mb-8">
                Choose from dozens of pre-built templates for appointments, inventory, contacts, and deals. 
                Customize everything to match your business needs perfectly.
              </p>
              <div className="flex flex-col sm:flex-row gap-4">
                <Button size="lg" onClick={() => window.location.href = '/api/login'}>
                  Start Building Now
                </Button>
                <Button variant="outline" size="lg">
                  <i className="fas fa-play mr-2"></i>
                  Watch Demo
                </Button>
              </div>
              <div className="flex items-center space-x-6 mt-8 text-sm text-slate-500">
                <div className="flex items-center space-x-2">
                  <i className="fas fa-check text-green-500"></i>
                  <span>No coding required</span>
                </div>
                <div className="flex items-center space-x-2">
                  <i className="fas fa-check text-green-500"></i>
                  <span>30+ templates</span>
                </div>
                <div className="flex items-center space-x-2">
                  <i className="fas fa-check text-green-500"></i>
                  <span>Free trial</span>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden">
                <div className="bg-slate-100 px-4 py-3 border-b border-slate-200">
                  <div className="flex items-center space-x-2">
                    <div className="w-3 h-3 bg-red-400 rounded-full"></div>
                    <div className="w-3 h-3 bg-yellow-400 rounded-full"></div>
                    <div className="w-3 h-3 bg-green-400 rounded-full"></div>
                  </div>
                </div>
                <img 
                  src="https://images.unsplash.com/photo-1551288049-bebda4e38f71?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&h=500" 
                  alt="CRM Dashboard Preview" 
                  className="w-full h-auto" 
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Template Selection Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-4">
              Choose Your CRM Templates
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Pick and customize templates for each section of your CRM. Mix and match to create the perfect solution for your business.
            </p>
          </div>

          <div className="grid lg:grid-cols-4 md:grid-cols-2 gap-8 mb-12">
            {templateCategories.map((category) => (
              <div 
                key={category.category}
                className="bg-slate-50 rounded-xl p-6 hover:bg-slate-100 transition-colors cursor-pointer border border-slate-200"
              >
                <div className={`w-12 h-12 bg-${category.color}-100 rounded-lg flex items-center justify-center mb-4`}>
                  <i className={`${category.icon} text-${category.color}-600 text-xl`}></i>
                </div>
                <h3 className="text-lg font-semibold text-slate-900 mb-2">{category.title}</h3>
                <p className="text-slate-600 text-sm mb-4">{category.description}</p>
                <div className="text-sm text-primary-600 font-medium">
                  {category.count} templates available <i className="fas fa-arrow-right ml-1"></i>
                </div>
              </div>
            ))}
          </div>

          <div className="bg-slate-50 rounded-xl p-8 border border-slate-200">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-semibold text-slate-900">Appointment Booking Templates</h3>
              <Button variant="ghost" className="text-primary-600 hover:text-primary-700">
                View All Templates <i className="fas fa-external-link-alt ml-1"></i>
              </Button>
            </div>

            <div className="grid lg:grid-cols-3 md:grid-cols-2 gap-6">
              {appointmentTemplates.map((template, index) => (
                <Card key={index} className="hover:shadow-lg transition-shadow cursor-pointer">
                  <div className="h-40 bg-gradient-to-br from-blue-100 to-blue-200"></div>
                  <CardContent className="p-4">
                    <h4 className="font-semibold text-slate-900 mb-2">{template.name}</h4>
                    <p className="text-sm text-slate-600 mb-3">{template.description}</p>
                    <div className="flex items-center justify-between">
                      <span className={`text-xs bg-${template.badgeColor}-100 text-${template.badgeColor}-700 px-2 py-1 rounded`}>
                        {template.badge}
                      </span>
                      <Button variant="ghost" size="sm" className="text-primary-600 hover:text-primary-700">
                        Preview
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-20 bg-slate-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-4">
              Everything You Need for Success
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Our platform includes all the tools and integrations you need to run your business effectively.
            </p>
          </div>

          <div className="grid lg:grid-cols-3 md:grid-cols-2 gap-8">
            {features.map((feature, index) => (
              <div key={index} className="text-center">
                <div className={`w-16 h-16 bg-${feature.color}-100 rounded-xl flex items-center justify-center mx-auto mb-4`}>
                  <i className={`${feature.icon} text-${feature.color}-600 text-2xl`}></i>
                </div>
                <h3 className="text-xl font-semibold text-slate-900 mb-3">{feature.title}</h3>
                <p className="text-slate-600">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 mb-4">
              Choose Your Plan
            </h2>
            <p className="text-xl text-slate-600 max-w-3xl mx-auto">
              Start free and scale as you grow. All plans include unlimited templates and customization.
            </p>
          </div>

          <div className="grid lg:grid-cols-3 gap-8">
            {pricingPlans.map((plan, index) => (
              <Card key={index} className={`p-8 ${plan.popular ? 'bg-primary-600 text-white border-primary-600' : ''} relative`}>
                {plan.popular && (
                  <div className="absolute -top-4 left-1/2 transform -translate-x-1/2">
                    <span className="bg-orange-500 text-white px-4 py-1 rounded-full text-sm font-medium">
                      Most Popular
                    </span>
                  </div>
                )}
                <div className="text-center mb-8">
                  <h3 className={`text-xl font-bold mb-2 ${plan.popular ? 'text-white' : 'text-slate-900'}`}>
                    {plan.name}
                  </h3>
                  <div className={`text-4xl font-bold mb-1 ${plan.popular ? 'text-white' : 'text-slate-900'}`}>
                    ${plan.price}
                  </div>
                  <div className={plan.popular ? 'text-primary-100' : 'text-slate-600'}>
                    {plan.period}
                  </div>
                </div>
                <ul className="space-y-3 mb-8">
                  {plan.features.map((feature, featureIndex) => (
                    <li key={featureIndex} className="flex items-center space-x-3">
                      <i className={`fas fa-check ${plan.popular ? 'text-green-300' : 'text-green-500'}`}></i>
                      <span className={plan.popular ? 'text-white' : 'text-slate-600'}>{feature}</span>
                    </li>
                  ))}
                </ul>
                <Button 
                  variant={plan.popular ? "secondary" : plan.buttonVariant} 
                  className="w-full"
                  onClick={() => window.location.href = '/api/login'}
                >
                  {plan.buttonText}
                </Button>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-primary-600">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl lg:text-4xl font-bold text-white mb-6">
            Ready to Build Your Perfect CRM?
          </h2>
          <p className="text-xl text-primary-100 max-w-3xl mx-auto mb-8">
            Join thousands of businesses who have transformed their customer relationships with our platform.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Button 
              size="lg" 
              variant="secondary"
              onClick={() => window.location.href = '/api/login'}
            >
              Start Building Now
            </Button>
            <Button size="lg" variant="outline" className="border-primary-400 text-primary-100 hover:bg-primary-700">
              Schedule Demo
            </Button>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-900 text-slate-300 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-4 md:grid-cols-2 gap-8">
            <div>
              <div className="flex items-center space-x-2 mb-4">
                <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                  <i className="fas fa-chart-line text-white text-sm"></i>
                </div>
                <span className="text-xl font-bold text-white">CRM Builder</span>
              </div>
              <p className="text-slate-400 mb-4">
                Build custom CRMs that perfectly fit your business needs with our template-based platform.
              </p>
              <div className="flex space-x-4">
                <a href="#" className="text-slate-400 hover:text-white">
                  <i className="fab fa-twitter"></i>
                </a>
                <a href="#" className="text-slate-400 hover:text-white">
                  <i className="fab fa-linkedin"></i>
                </a>
                <a href="#" className="text-slate-400 hover:text-white">
                  <i className="fab fa-github"></i>
                </a>
              </div>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Product</h4>
              <ul className="space-y-2">
                <li><a href="#" className="hover:text-white">Templates</a></li>
                <li><a href="#" className="hover:text-white">Features</a></li>
                <li><a href="#" className="hover:text-white">Integrations</a></li>
                <li><a href="#" className="hover:text-white">API</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Support</h4>
              <ul className="space-y-2">
                <li><a href="#" className="hover:text-white">Documentation</a></li>
                <li><a href="#" className="hover:text-white">Help Center</a></li>
                <li><a href="#" className="hover:text-white">Contact Us</a></li>
                <li><a href="#" className="hover:text-white">Status</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-semibold text-white mb-4">Company</h4>
              <ul className="space-y-2">
                <li><a href="#" className="hover:text-white">About</a></li>
                <li><a href="#" className="hover:text-white">Blog</a></li>
                <li><a href="#" className="hover:text-white">Careers</a></li>
                <li><a href="#" className="hover:text-white">Privacy</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-slate-800 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-slate-400">© 2024 CRM Builder. All rights reserved.</p>
            <div className="flex space-x-6 mt-4 md:mt-0">
              <a href="#" className="text-slate-400 hover:text-white text-sm">Terms</a>
              <a href="#" className="text-slate-400 hover:text-white text-sm">Privacy</a>
              <a href="#" className="text-slate-400 hover:text-white text-sm">Cookies</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
