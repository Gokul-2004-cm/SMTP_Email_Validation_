import React, { useState } from 'react';
import { toast, ToastContainer } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';

const App = () => {
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: ''
  });
  
  const [errors, setErrors] = useState({
    firstName: '',
    lastName: '',
    email: []
  });
  
  const [isValidating, setIsValidating] = useState(false);

  // Real-time name validation - only allow alphabets
  const handleNameChange = (field, value) => {
    // Filter out non-alphabetic characters
    const alphabeticOnly = value.replace(/[^a-zA-Z]/g, '');
    
    setFormData(prev => ({
      ...prev,
      [field]: alphabeticOnly
    }));
    
    // Clear errors when user starts typing valid characters
    if (alphabeticOnly === value && value !== '') {
      setErrors(prev => ({
        ...prev,
        [field]: ''
      }));
    }
  };

  const handleEmailChange = (value) => {
    setFormData(prev => ({
      ...prev,
      email: value
    }));
    
    // Clear email errors when user types
    setErrors(prev => ({
      ...prev,
      email: []
    }));
  };

  const validateNames = () => {
    const nameErrors = {};
    let hasNameErrors = false;
    
    if (!formData.firstName.trim()) {
      nameErrors.firstName = 'First name is required';
      hasNameErrors = true;
    } else if (!/^[a-zA-Z]+$/.test(formData.firstName)) {
      nameErrors.firstName = 'Only letters allowed';
      hasNameErrors = true;
    }
    
    if (!formData.lastName.trim()) {
      nameErrors.lastName = 'Last name is required';  
      hasNameErrors = true;
    } else if (!/^[a-zA-Z]+$/.test(formData.lastName)) {
      nameErrors.lastName = 'Only letters allowed';
      hasNameErrors = true;
    }
    
    return { nameErrors, hasNameErrors };
  };

  const handleCheck = async () => {
    setIsValidating(true);
    
    // Validate names locally first
    const { nameErrors, hasNameErrors } = validateNames();
    
    if (hasNameErrors) {
      setErrors(prev => ({
        ...prev,
        ...nameErrors
      }));
      
      // Show name error toast (top-right)
      toast.error('There is an issue in the name, recheck it.', {
        position: 'top-right',
        autoClose: 5000,
        hideProgressBar: false,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
      });
      
      setIsValidating(false);
      return;
    }

    try {
      const response = await fetch('http://localhost:4000/verify', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (data.valid) {
        // Success - show top-left toast
        toast.success('Email is correct.', {
          position: 'top-left',
          autoClose: 5000,
          hideProgressBar: false,
          closeOnClick: true,
          pauseOnHover: true,
          draggable: true,
        });
        
        // Clear all errors
        setErrors({
          firstName: '',
          lastName: '',
          email: []
        });
        
        // Show mail sent confirmation
        if (data.mailSent) {
          setTimeout(() => {
            toast.info('Verification email sent successfully!', {
              position: 'top-left',
              autoClose: 3000,
            });
          }, 1000);
        }
        
      } else {
        // Handle different types of errors
        if (data.fieldErrors) {
          const newErrors = { ...errors };
          
          // Name errors
          if (data.fieldErrors.firstName) {
            newErrors.firstName = data.fieldErrors.firstName;
            toast.error('There is an issue in the name, recheck it.', {
              position: 'top-right',
              autoClose: 5000,
            });
          }
          
          if (data.fieldErrors.lastName) {
            newErrors.lastName = data.fieldErrors.lastName;
            if (!data.fieldErrors.firstName) {
              toast.error('There is an issue in the name, recheck it.', {
                position: 'top-right',
                autoClose: 5000,
              });
            }
          }
          
          // Email errors
          if (data.fieldErrors.email) {
            newErrors.email = data.fieldErrors.email;
            toast.error('Failed to obey SMTP protocol, please recheck it.', {
              position: 'top-right',
              autoClose: 5000,
            });
          }
          
          setErrors(newErrors);
        } else if (data.errors) {
          // General email errors
          setErrors(prev => ({
            ...prev,
            email: data.errors
          }));
          
          toast.error('Failed to obey SMTP protocol, please recheck it.', {
            position: 'top-right',
            autoClose: 5000,
          });
        }
      }
    } catch (error) {
      console.error('Network error:', error);
      toast.error('Network error. Please check if the backend server is running.', {
        position: 'top-right',
        autoClose: 5000,
      });
    }
    
    setIsValidating(false);
  };

  const handleClear = () => {
    setFormData({
      firstName: '',
      lastName: '',
      email: ''
    });
    
    setErrors({
      firstName: '',
      lastName: '',
      email: []
    });
    
    // Clear all toasts
    toast.dismiss();
  };

  return (
    <div className="app">
      <ToastContainer />
      
      <div className="container">
        <header className="header">
          <h1>Email Validator</h1>
          <p className="subtitle">Context-Free Grammar Based Email Validation</p>
        </header>

        <main className="main-content">
          <form className="validation-form" onSubmit={(e) => e.preventDefault()}>
            
            {/* Names Row - Side by Side */}
            <div className="names-row">
              <div className="form-group">
                <label htmlFor="firstName" className="form-label">First Name</label>
                <input
                  type="text"
                  id="firstName"
                  name="firstName"
                  value={formData.firstName}
                  onChange={(e) => handleNameChange('firstName', e.target.value)}
                  className={`form-control ${errors.firstName ? 'error' : ''}`}
                  placeholder="Enter first name"
                  autoComplete="given-name"
                />
                {errors.firstName && (
                  <div className="error-message">{errors.firstName}</div>
                )}
              </div>

              <div className="form-group">
                <label htmlFor="lastName" className="form-label">Last Name</label>
                <input
                  type="text"
                  id="lastName"
                  name="lastName"
                  value={formData.lastName}
                  onChange={(e) => handleNameChange('lastName', e.target.value)}
                  className={`form-control ${errors.lastName ? 'error' : ''}`}
                  placeholder="Enter last name"
                  autoComplete="family-name"
                />
                {errors.lastName && (
                  <div className="error-message">{errors.lastName}</div>
                )}
              </div>
            </div>

            {/* Email Field */}
            <div className="form-group">
              <label htmlFor="email" className="form-label">Email Address</label>
              <input
                type="email"
                id="email"
                name="email"
                value={formData.email}
                onChange={(e) => handleEmailChange(e.target.value)}
                className={`form-control ${errors.email.length > 0 ? 'error' : ''}`}
                placeholder="Enter email address"
                autoComplete="email"
              />
              {errors.email.length > 0 && (
                <div className="email-errors">
                  {errors.email.map((error, index) => (
                    <div key={index} className="error-message">• {error}</div>
                  ))}
                </div>
              )}
            </div>

            {/* Buttons */}
            <div className="button-group">
              <button
                type="button"
                onClick={handleCheck}
                disabled={isValidating}
                className="btn btn-primary"
              >
                {isValidating ? 'Checking...' : 'Check'}
              </button>
              
              <button
                type="button"
                onClick={handleClear}
                className="btn btn-secondary"
              >
                Clear
              </button>
            </div>
          </form>

          <section className="info-section">
            <h3>About This Validator</h3>
            <p>
              This application demonstrates <strong>formal language theory</strong> through 
              a Context-Free Grammar (CFG) based email parser. Unlike regular expression 
              validators, this implementation uses recursive descent parsing to validate 
              email addresses according to SMTP protocol standards.
            </p>
            
            <details className="grammar-details">
              <summary>View Grammar Definition</summary>
              <pre className="grammar-text">{`
S → localpart "@" domain
localpart → dotstring | quoted_string
dotstring → atom ( "." atom )*
atom → atomchar+
atomchar → ALPHA | DIGIT | special_chars
domain → label ( "." label )*
label → letdig ( letdig | hyphen )* letdig | letdig
              `}</pre>
            </details>
          </section>
        </main>
      </div>
    </div>
  );
};

export default App;
