import React from "react";

class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true };
  }

  componentDidCatch(error, errorInfo) {
    console.error("Error caught by ErrorBoundary:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center  justify-center bg-gradient-to-br from-gray-50 to-gray-100 px-4">
          <div className="max-w-md w-full p-8 cardBG rounded-xl transition-all duration-300 hover:shadow-xl">
            <div className="flex justify-center mb-3">
              <h1 className="text-lg montserrat tracking-wide sm:text-4xl font-extrabold text-black ">OOPS!</h1>
            </div>

            <h1 className="text-lg montserrat sm:text-3xl font-bold text-brown mb-3">
              Something went wrong!
            </h1>
            <p className="text-gray-600 montserrat text-xs sm:text-base mb-6">
              We ran into an unexpected problem. Don’t worry—you can try
              refreshing the page, or check back again later. If the issue
              persists, please contact our support team.
            </p>

            <div className="flex flex-col montserrat sm:flex-row gap-3 justify-center">
              <button
                onClick={() => window.location.reload()}
                className="px-5 py-2.5 bg-brown text-xs sm:text-sm cp  text-white font-medium rounded-lg transition-colors duration-300 focus:outline-none "
              >
                Reload Page
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
