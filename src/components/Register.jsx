import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import Header from './Header.jsx';
import Footer from './Footer.jsx';
import InfoTooltip from '../core/constants/InfoTooltip';
import RegisterService from '../core/service/RegisterService';
import { showSuccessToast, showErrorToastFromError } from '../core/utils/toast';
import { storeAuthData, STORAGE_KEYS } from '../core/utils/tokenStorage';
import { validatePassword, validatePhone, validateEmail } from '../core/utils/Utils';
import './Register.css';

const EMPLOYER_INITIAL = {
  email: '',
  password: '',
  confirmPassword: '',
  firstName: '',
  lastName: '',
  phoneNumber: '',
  companyName: '',
  description: '',
  companyEmail: '',
  companyPhone: '',
  buildingAddress: '',
  streetAddress: '',
  city: '',
  state: '',
  postalCode: '',
  country: ''
};

function Register() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phoneNumber: '',
    password: '',
    confirmPassword: '',
    userType: 'chef' // 'chef' or 'employer'
  });
  const [employerFormData, setEmployerFormData] = useState(EMPLOYER_INITIAL);
  const [isLoading, setIsLoading] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name === 'userType') {
      setFieldErrors({});
    }
    setFormData(prev => {
      const newFormData = {
        ...prev,
        [name]: value
      };
      
      // Real-time validation for confirmPassword
      if (name === 'confirmPassword' || name === 'password') {
        setFieldErrors(prevErrors => {
          const newErrors = { ...prevErrors };
          
          // If confirmPassword field is being changed or password is being changed
          if (name === 'confirmPassword') {
            // Validate confirmPassword against current password (before update)
            if (value && prev.password && value !== prev.password) {
              newErrors.confirmPassword = 'Passwords do not match';
            } else {
              // If passwords match or confirmPassword is empty, clear error
              delete newErrors.confirmPassword;
            }
          } else if (name === 'password') {
            // If password changes, validate against confirmPassword
            if (prev.confirmPassword && value !== prev.confirmPassword) {
              newErrors.confirmPassword = 'Passwords do not match';
            } else if (prev.confirmPassword && value === prev.confirmPassword) {
              delete newErrors.confirmPassword;
            }
          }
          
          return newErrors;
        });
      } else {
        // Clear error for other fields when user starts typing
        if (fieldErrors[name]) {
          setFieldErrors(prev => {
            const newErrors = { ...prev };
            delete newErrors[name];
            return newErrors;
          });
        }
      }
      
      return newFormData;
    });
  };

  const handleEmployerChange = (e) => {
    const { name, value } = e.target;
    setEmployerFormData(prev => {
      const newData = { ...prev, [name]: value };
      if (name === 'confirmPassword' || name === 'password') {
        setFieldErrors(prevErrors => {
          const next = { ...prevErrors };
          if (name === 'confirmPassword') {
            if (value && prev.password && value !== prev.password) {
              next.confirmPassword = 'Passwords do not match';
            } else {
              delete next.confirmPassword;
            }
          } else {
            if (prev.confirmPassword && value !== prev.confirmPassword) {
              next.confirmPassword = 'Passwords do not match';
            } else if (prev.confirmPassword && value === prev.confirmPassword) {
              delete next.confirmPassword;
            }
          }
          return next;
        });
      } else if (fieldErrors[name]) {
        setFieldErrors(prev => {
          const next = { ...prev };
          delete next[name];
          return next;
        });
      }
      return newData;
    });
  };

  const validateForm = () => {
    // Validate phone number
    const phoneValidation = validatePhone(formData.phoneNumber);
    if (!phoneValidation.isValid) {
      showErrorToastFromError(
        { message: phoneValidation.errorMessage || 'Invalid phone number' },
        phoneValidation.errorMessage || 'Invalid phone number'
      );
      return false;
    }

    // Validate password
    const passwordValidation = validatePassword(formData.password);
    if (!passwordValidation.isValid) {
      showErrorToastFromError(
        { message: passwordValidation.errorMessage || 'Invalid password' },
        passwordValidation.errorMessage || 'Invalid password'
      );
      return false;
    }

    // Check password length
    if (formData.password.length < 8) {
      showErrorToastFromError(
        { message: 'Password must be at least 8 characters long' },
        'Password must be at least 8 characters long'
      );
      return false;
    }

    // Check if passwords match
    if (formData.password !== formData.confirmPassword) {
      setFieldErrors(prev => ({
        ...prev,
        confirmPassword: 'Passwords do not match'
      }));
      showErrorToastFromError(
        { message: 'Passwords do not match' },
        'Passwords do not match'
      );
      return false;
    }

    return true;
  };

  const validateEmployerForm = () => {
    const e = employerFormData;

    const emailRes = validateEmail(e.email);
    if (!emailRes.isValid) {
      showErrorToastFromError(
        { message: 'Please enter a valid email address' },
        'Please enter a valid email address'
      );
      return false;
    }

    const companyEmailRes = validateEmail(e.companyEmail);
    if (!companyEmailRes.isValid) {
      showErrorToastFromError(
        { message: 'Please enter a valid company email address' },
        'Please enter a valid company email address'
      );
      return false;
    }

    const phoneRes = validatePhone(e.phoneNumber);
    if (!phoneRes.isValid) {
      showErrorToastFromError(
        { message: phoneRes.errorMessage || 'Invalid phone number' },
        phoneRes.errorMessage || 'Invalid phone number'
      );
      return false;
    }

    const companyPhoneRes = validatePhone(e.companyPhone);
    if (!companyPhoneRes.isValid) {
      showErrorToastFromError(
        { message: companyPhoneRes.errorMessage || 'Invalid company phone' },
        companyPhoneRes.errorMessage || 'Invalid company phone number'
      );
      return false;
    }

    const pwdRes = validatePassword(e.password);
    if (!pwdRes.isValid) {
      showErrorToastFromError(
        { message: pwdRes.errorMessage || 'Invalid password' },
        pwdRes.errorMessage || 'Invalid password'
      );
      return false;
    }

    if (e.password.length < 8) {
      showErrorToastFromError(
        { message: 'Password must be at least 8 characters long' },
        'Password must be at least 8 characters long'
      );
      return false;
    }

    if (e.password !== e.confirmPassword) {
      setFieldErrors(prev => ({ ...prev, confirmPassword: 'Passwords do not match' }));
      showErrorToastFromError(
        { message: 'Passwords do not match' },
        'Passwords do not match'
      );
      return false;
    }

    const required = [
      ['firstName', 'First name'],
      ['lastName', 'Last name'],
      ['companyName', 'Company name'],
      ['description', 'Description'],
      ['buildingAddress', 'Building address'],
      ['streetAddress', 'Street address'],
      ['city', 'City'],
      ['state', 'State'],
      ['postalCode', 'Postal code'],
      ['country', 'Country']
    ];
    for (const [key, label] of required) {
      if (!e[key] || !String(e[key]).trim()) {
        showErrorToastFromError(
          { message: `${label} is required` },
          `${label} is required`
        );
        return false;
      }
    }

    return true;
  };

  const handleSubmit = async (ev) => {
    ev.preventDefault();

    const isEmployer = formData.userType === 'employer';

    if (isEmployer) {
      if (!validateEmployerForm()) return;
    } else {
      if (!validateForm()) return;
    }

    setIsLoading(true);

    try {
      if (isEmployer) {
        const payload = {
          email: employerFormData.email.trim().toLowerCase(),
          password: employerFormData.password,
          firstName: employerFormData.firstName.trim(),
          lastName: employerFormData.lastName.trim(),
          phoneNumber: employerFormData.phoneNumber.trim(),
          companyName: employerFormData.companyName.trim(),
          description: employerFormData.description.trim(),
          companyEmail: employerFormData.companyEmail.trim().toLowerCase(),
          companyPhone: employerFormData.companyPhone.trim(),
          buildingAddress: employerFormData.buildingAddress.trim(),
          streetAddress: employerFormData.streetAddress.trim(),
          city: employerFormData.city.trim(),
          state: employerFormData.state.trim(),
          postalCode: employerFormData.postalCode.trim(),
          country: employerFormData.country.trim()
        };
        console.log(payload);
        // return;
        const response = await RegisterService.registerRestaurant(payload);
        if (response.data?.success || response.success) {
          const responseData = response.data || response;
          
          // Check if registration response includes auth data (tokens, user, etc.)
          if (responseData.data?.access_token && responseData.data?.refresh_token) {
            const { access_token, refresh_token, expires_in, refresh_expires_in, token_type, user } = responseData.data;
            
            // Prepare user data
            const userData = user ? {
              id: user.id,
              email: user.email,
              firstName: user.firstName,
              lastName: user.lastName,
              name: `${user.firstName} ${user.lastName}`,
              keycloakGlobalRole: user.keycloakGlobalRole,
              isActive: user.isActive,
              lastLoginAt: user.lastLoginAt,
              company: user.company,
              companyRole: user.companyRole
            } : null;

            // Store auth data using centralized utility
            storeAuthData({
              access_token,
              refresh_token,
              token_type,
              expires_in,
              refresh_expires_in,
              user: userData,
              companyRole: user?.companyRole
            });

            // Determine user type based on company presence
            if (user?.company) {
              localStorage.setItem(STORAGE_KEYS.USER_TYPE, 'employer');
            } else if (userData) {
              localStorage.setItem(STORAGE_KEYS.USER_TYPE, 'chef');
            }
          }
          
          showSuccessToast(responseData.message || response.message || 'Registration successful');
        } else {
          showErrorToastFromError({ message: response.data?.message || response.message || 'Registration failed' }, 'Registration failed. Please try again.');
        }
      } else {
        const registerData = {
          firstName: formData.firstName.trim(),
          lastName: formData.lastName.trim(),
          email: formData.email.trim().toLowerCase(),
          phoneNumber: formData.phoneNumber.trim(),
          password: formData.password,
          userType: formData.userType
        };
        const response = await RegisterService.register(registerData);
        if (response.data?.success || response.success) {
          const responseData = response.data || response;
          
          // Check if registration response includes auth data (tokens, user, etc.)
          if (responseData.data?.access_token && responseData.data?.refresh_token) {
            const { access_token, refresh_token, expires_in, refresh_expires_in, token_type, user } = responseData.data;
            
            // Prepare user data
            const userData = user ? {
              id: user.id,
              email: user.email,
              firstName: user.firstName,
              lastName: user.lastName,
              name: `${user.firstName} ${user.lastName}`,
              keycloakGlobalRole: user.keycloakGlobalRole,
              isActive: user.isActive,
              lastLoginAt: user.lastLoginAt,
              company: user.company,
              companyRole: user.companyRole
            } : null;

            // Store auth data using centralized utility
            storeAuthData({
              access_token,
              refresh_token,
              token_type,
              expires_in,
              refresh_expires_in,
              user: userData,
              companyRole: user?.companyRole
            });

            // Determine user type based on company presence
            if (user?.company) {
              localStorage.setItem(STORAGE_KEYS.USER_TYPE, 'employer');
            } else if (userData) {
              localStorage.setItem(STORAGE_KEYS.USER_TYPE, 'chef');
            }
          }
          
          showSuccessToast(responseData.message || response.message || 'Registration successful');
        } else {
          showErrorToastFromError({ message: response.data?.message || response.message || 'Registration failed' }, 'Registration failed. Please try again.');
        }
      }

      if (isEmployer) {
        setEmployerFormData(EMPLOYER_INITIAL);
      } else {
        setFormData({
          firstName: '',
          lastName: '',
          email: '',
          phoneNumber: '',
          password: '',
          confirmPassword: '',
          userType: 'chef'
        });
      }
      setFieldErrors({});

      setTimeout(() => navigate('/signin'), 2000);
    } catch (error) {
      showErrorToastFromError(error, 'Registration failed. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="register-page">
      <Header />
      <div className="register-container">
        <div className="register-box">
          <h1 className="register-heading">Create your account</h1>
          <p className="register-subtitle">Join our network to find or hire exceptional culinary professionals.</p>
          
          <div className="register-legal">
            <p>
              By creating an account, you understand and agree to our{' '}
              <a href="#terms" className="legal-link">Terms</a>. You also consent to our{' '}
              <a href="#cookie" className="legal-link">Cookie</a> and{' '}
              <a href="#privacy" className="legal-link">Privacy</a> policies. You will receive marketing messages and may opt out at any time.
            </p>
          </div>

          <form className="register-form" onSubmit={handleSubmit} autoComplete="off">
            <div className="user-type-selection">
              <label className="user-type-label">I am a:</label>
              <div className="user-type-options">
                <label className="user-type-option">
                  <input
                    type="radio"
                    name="userType"
                    value="chef"
                    checked={formData.userType === 'chef'}
                    onChange={handleChange}
                  />
                  <span>Chef / Culinary Professional</span>
                </label>
                <label className="user-type-option">
                  <input
                    type="radio"
                    name="userType"
                    value="employer"
                    checked={formData.userType === 'employer'}
                    onChange={handleChange}
                  />
                  <span>Employer / Restaurant</span>
                </label>
              </div>
            </div>

            {formData.userType === 'chef' ? (
              <>
                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="firstName" className="form-label">
                      First Name *
                    </label>
                    <input
                      type="text"
                      id="firstName"
                      name="firstName"
                      autoComplete="nope"
                      className="form-input"
                      placeholder="Enter your first name"
                      value={formData.firstName}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="lastName" className="form-label">
                      Last Name *
                    </label>
                    <input
                      type="text"
                      id="lastName"
                      name="lastName"
                      autoComplete="nope"
                      className="form-input"
                      placeholder="Enter your last name"
                      value={formData.lastName}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="email" className="form-label">
                    Email Address *
                  </label>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    autoComplete="nope"
                    className="form-input"
                    placeholder="Enter email address"
                    value={formData.email}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="phoneNumber" className="form-label">
                    Phone Number *
                  </label>
                  <input
                    type="tel"
                    id="phoneNumber"
                    name="phoneNumber"
                    autoComplete="nope"
                    className="form-input"
                    placeholder="xxxx-xxxx-xx"
                    value={formData.phoneNumber}
                    onChange={handleChange}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="password" className="form-label">
                    Password *
                    <InfoTooltip
                      id="password-tooltip"
                      content="Password must contain:&#10;• At least 8 characters&#10;• At least one uppercase letter&#10;• At least one lowercase letter"
                      place="right"
                    />
                  </label>
                  <input
                    type="password"
                    id="password"
                    name="password"
                    autoComplete="new-password"
                    className="form-input"
                    placeholder="Create a strong password"
                    value={formData.password}
                    onChange={handleChange}
                    required
                    minLength="8"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="confirmPassword" className="form-label">
                    Confirm Password *
                  </label>
                  <input
                    type="password"
                    id="confirmPassword"
                    name="confirmPassword"
                    autoComplete="new-password"
                    className={`form-input ${fieldErrors.confirmPassword ? 'error' : ''}`}
                    placeholder="Confirm your password"
                    value={formData.confirmPassword}
                    onChange={handleChange}
                    required
                  />
                  {fieldErrors.confirmPassword && (
                    <small className="form-error">{fieldErrors.confirmPassword}</small>
                  )}
                </div>
              </>
            ) : (
              <>
              
                  <div className="form-group">
                    <label htmlFor="employer-email" className="form-label">
                      Email *
                    </label>
                    <input
                      type="email"
                      id="employer-email"
                      name="email"
                      autoComplete="nope"
                      className="form-input"
                      placeholder="Enter email address"
                      value={employerFormData.email}
                      onChange={handleEmployerChange}
                      required
                    />
                  </div>
                  
                

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="employer-firstName" className="form-label">
                      First Name *
                    </label>
                    <input
                      type="text"
                      id="employer-firstName"
                      name="firstName"
                      autoComplete="nope"
                      className="form-input"
                      placeholder="Enter your first name"
                      value={employerFormData.firstName}
                      onChange={handleEmployerChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="employer-lastName" className="form-label">
                      Last Name *
                    </label>
                    <input
                      type="text"
                      id="employer-lastName"
                      name="lastName"
                      autoComplete="nope"
                      className="form-input"
                      placeholder="Enter your last name"
                      value={employerFormData.lastName}
                      onChange={handleEmployerChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="employer-phoneNumber" className="form-label">
                      Phone Number *
                    </label>
                    <input
                      type="tel"
                      id="employer-phoneNumber"
                      name="phoneNumber"
                      autoComplete="nope"
                      className="form-input"
                      placeholder="+1234567890"
                      value={employerFormData.phoneNumber}
                      onChange={handleEmployerChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="employer-companyName" className="form-label">
                      Company Name *
                    </label>
                    <input
                      type="text"
                      id="employer-companyName"
                      name="companyName"
                      autoComplete="nope"
                      className="form-input"
                      placeholder="e.g. Joe's Pizza"
                      value={employerFormData.companyName}
                      onChange={handleEmployerChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="employer-description" className="form-label">
                    Description *
                  </label>
                  <textarea
                    id="employer-description"
                    name="description"
                    autoComplete="nope"
                    className="form-input"
                    placeholder="Brief description of your business"
                    value={employerFormData.description}
                    onChange={handleEmployerChange}
                    required
                    rows={4}
                  />
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="employer-companyEmail" className="form-label">
                      Company Email *
                    </label>
                    <input
                      type="email"
                      id="employer-companyEmail"
                      name="companyEmail"
                      autoComplete="nope"
                      className="form-input"
                      placeholder="info@example.com"
                      value={employerFormData.companyEmail}
                      onChange={handleEmployerChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="employer-companyPhone" className="form-label">
                      Company Phone *
                    </label>
                    <input
                      type="tel"
                      id="employer-companyPhone"
                      name="companyPhone"
                      autoComplete="nope"
                      className="form-input"
                      placeholder="+1234567891"
                      value={employerFormData.companyPhone}
                      onChange={handleEmployerChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="employer-buildingAddress" className="form-label">
                      Building Address *
                    </label>
                    <input
                      type="text"
                      id="employer-buildingAddress"
                      name="buildingAddress"
                      autoComplete="nope"
                      className="form-input"
                      placeholder="e.g. 123"
                      value={employerFormData.buildingAddress}
                      onChange={handleEmployerChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="employer-streetAddress" className="form-label">
                      Street Address *
                    </label>
                    <input
                      type="text"
                      id="employer-streetAddress"
                      name="streetAddress"
                      autoComplete="nope"
                      className="form-input"
                      placeholder="e.g. Main Street"
                      value={employerFormData.streetAddress}
                      onChange={handleEmployerChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="employer-city" className="form-label">
                      City *
                    </label>
                    <input
                      type="text"
                      id="employer-city"
                      name="city"
                      autoComplete="nope"
                      className="form-input"
                      placeholder="e.g. New York"
                      value={employerFormData.city}
                      onChange={handleEmployerChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="employer-state" className="form-label">
                      State *
                    </label>
                    <input
                      type="text"
                      id="employer-state"
                      name="state"
                      autoComplete="nope"
                      className="form-input"
                      placeholder="e.g. NY"
                      value={employerFormData.state}
                      onChange={handleEmployerChange}
                      required
                    />
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label htmlFor="employer-postalCode" className="form-label">
                      Postal Code *
                    </label>
                    <input
                      type="text"
                      id="employer-postalCode"
                      name="postalCode"
                      autoComplete="nope"
                      className="form-input"
                      placeholder="e.g. 10001"
                      value={employerFormData.postalCode}
                      onChange={handleEmployerChange}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="employer-country" className="form-label">
                      Country *
                    </label>
                    <input
                      type="text"
                      id="employer-country"
                      name="country"
                      autoComplete="nope"
                      className="form-input"
                      placeholder="e.g. USA"
                      value={employerFormData.country}
                      onChange={handleEmployerChange}
                      required
                    />
                  </div>
                </div>
              <div className="form-row">
              <div className="form-group">
                    <label htmlFor="employer-password" className="form-label">
                      Password *
                      <InfoTooltip
                        id="employer-password-tooltip"
                        content="Password must contain:&#10;• At least 8 characters&#10;• At least one uppercase letter&#10;• At least one lowercase letter"
                        place="right"
                      />
                    </label>
                    <input
                      type="password"
                      id="employer-password"
                      name="password"
                      autoComplete="new-password"
                      className="form-input"
                      placeholder="Create a strong password"
                      value={employerFormData.password}
                      onChange={handleEmployerChange}
                      required
                      minLength="8"
                    />
                  </div>
                <div className="form-group">
                  <label htmlFor="employer-confirmPassword" className="form-label">
                    Confirm Password *
                  </label>
                  <input
                    type="text"
                    id="employer-confirmPassword"
                    name="confirmPassword"
                    autoComplete="new-password"
                    className={`form-input ${fieldErrors.confirmPassword ? 'error' : ''}`}
                    placeholder="Confirm your password"
                    value={employerFormData.confirmPassword}
                    onChange={handleEmployerChange}
                    required
                  />
                  {fieldErrors.confirmPassword && (
                    <small className="form-error">{fieldErrors.confirmPassword}</small>
                  )}
                </div>
              </div>
              </>
            )}

            <button 
              type="submit" 
              className="register-submit-btn"
              disabled={isLoading}
            >
              {isLoading ? 'Creating Account...' : 'Create Account'}
              {!isLoading && (
                <svg width="20" height="20" viewBox="0 0 20 20" fill="none" style={{ marginLeft: '8px' }}>
                  <path d="M7.5 15L12.5 10L7.5 5" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              )}
            </button>

            <div className="register-login-link">
              <p>
                Already have an account?{' '}
                <Link to="/signin" className="login-link">Sign in</Link>
              </p>
            </div>
          </form>
        </div>
      </div>
      <Footer />
    </div>
  );
}

export default Register;

