import React, { useState, useEffect } from "react";
import { Form, Button, Alert, Modal } from "react-bootstrap";
import { useDispatch, useSelector } from "react-redux";
import {
  registerUser,
  loginUser,
  clearAuthMessages,
  socialLogin,
  requestPasswordReset,
  clearPasswordResetMessages,
} from "../redux/slices/authSlice";
import styles from "./Auth.module.css";
import { FaGoogle, FaFacebookF } from "react-icons/fa";
import { useNavigate } from "react-router-dom";

const App = () => {
  const [rightPanelActive, setRightPanelActive] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });

  const [showForgotPasswordModal, setShowForgotPasswordModal] = useState(false);
  const [forgotPasswordEmail, setForgotPasswordEmail] = useState("");

  const dispatch = useDispatch();
  const navigate = useNavigate();

  const {
    loading,
    error,
    successMessage,
    isAuthenticated,
    resetLoading,
    resetError,
    resetSuccessMessage,
  } = useSelector((state) => state.auth);

  useEffect(() => {
    dispatch(clearAuthMessages());
    dispatch(clearPasswordResetMessages());
    setFormData({
      name: "",
      email: "",
      phone: "",
      password: "",
      confirmPassword: "",
    });
  }, [rightPanelActive, dispatch]);

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/");
    }
  }, [isAuthenticated, navigate]);

  useEffect(() => {
    if (!showForgotPasswordModal) {
      dispatch(clearPasswordResetMessages());
      setForgotPasswordEmail("");
    }
  }, [showForgotPasswordModal, dispatch]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    dispatch(clearAuthMessages());

    if (rightPanelActive) {
      // ✅ Confirm password check before calling backend
      if (formData.password !== formData.confirmPassword) {
        dispatch({
          type: "auth/setError",
          payload: "Passwords do not match.",
        });
        return;
      }
      dispatch(
        registerUser({
          name: formData.name,
          email: formData.email,
          phone: formData.phone,
          password: formData.password,
        })
      );
    } else {
      dispatch(loginUser({ email: formData.email, password: formData.password }));
    }
  };

  const handleSocialLogin = (provider) => {
    dispatch(
      socialLogin({
        provider,
        token: `mock_social_token_for_${provider}`,
      })
    );
  };

  return (
    <div className={styles.authPage}>
      <div
        className={`${styles.container} ${
          rightPanelActive ? styles.rightPanelActive : ""
        }`}
      >
        {/* 🔹 Sign Up */}
        <div className={`${styles.formContainer} ${styles.signUpContainer}`}>
          <Form onSubmit={handleSubmit} className={styles.form}>
            <h2>Create Account</h2>
            <div className={styles.socialIcons}>
              <button type="button" onClick={() => handleSocialLogin("Google")}>
                <FaGoogle />
              </button>
              <button type="button" onClick={() => handleSocialLogin("Facebook")}>
                <FaFacebookF />
              </button>
            </div>
            <span>or use your email for registration</span>

            {error && <Alert variant="danger">{error}</Alert>}
            {successMessage && <Alert variant="success">{successMessage}</Alert>}

            <Form.Control
              type="text"
              placeholder="Name"
              name="name"
              value={formData.name}
              onChange={handleChange}
              required
              className={styles.input}
            />
            <Form.Control
              type="email"
              placeholder="Email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className={styles.input}
            />
            <Form.Control
              type="text"
              placeholder="Phone"
              name="phone"
              value={formData.phone}
              onChange={handleChange}
              required
              className={styles.input}
            />
            <Form.Control
              type="password"
              placeholder="Password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              className={styles.input}
            />
            {/* ✅ Confirm Password field added */}
            <Form.Control
              type="password"
              placeholder="Confirm Password"
              name="confirmPassword"
              value={formData.confirmPassword}
              onChange={handleChange}
              required
              className={styles.input}
            />

            <Button type="submit" className={styles.mainButton}>
              {loading ? "Signing Up..." : "Sign Up"}
            </Button>
          </Form>
        </div>

        {/* 🔹 Sign In */}
        <div className={`${styles.formContainer} ${styles.signInContainer}`}>
          <Form onSubmit={handleSubmit} className={styles.form}>
            <h2>Sign in</h2>
            <div className={styles.socialIcons}>
              <button type="button" onClick={() => handleSocialLogin("Google")}>
                <FaGoogle />
              </button>
              <button type="button" onClick={() => handleSocialLogin("Facebook")}>
                <FaFacebookF />
              </button>
            </div>
            <span>or use your account</span>

            {error && <Alert variant="danger">{error}</Alert>}
            {successMessage && <Alert variant="success">{successMessage}</Alert>}

            <Form.Control
              type="email"
              placeholder="Email"
              name="email"
              value={formData.email}
              onChange={handleChange}
              required
              className={styles.input}
            />
            <Form.Control
              type="password"
              placeholder="Password"
              name="password"
              value={formData.password}
              onChange={handleChange}
              required
              className={styles.input}
            />

            <a
              href="#"
              className={styles.forgot}
              onClick={() => setShowForgotPasswordModal(true)}
            >
              Forgot your password?
            </a>

            <Button type="submit" className={styles.mainButton}>
              {loading ? "Signing In..." : "Sign In"}
            </Button>
          </Form>
        </div>

        {/* 🔹 Overlay */}
        <div className={styles.overlayContainer}>
          <div className={styles.overlay}>
            <div className={`${styles.overlayPanel} ${styles.overlayLeft}`}>
              <h2>Welcome Back!</h2>
              <p>To keep connected with us please login</p>
              <Button
                className={styles.ghostButton}
                onClick={() => setRightPanelActive(false)}
              >
                Sign In
              </Button>
            </div>
            <div className={`${styles.overlayPanel} ${styles.overlayRight}`}>
              <h2>Hello, Friend!</h2>
              <p>Enter your details and start your journey with us</p>
              <Button
                className={styles.ghostButton}
                onClick={() => setRightPanelActive(true)}
              >
                Sign Up
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* 🔹 Forgot Password Modal */}
      <Modal
        show={showForgotPasswordModal}
        onHide={() => setShowForgotPasswordModal(false)}
        centered
      >
        <Modal.Header closeButton>
          <Modal.Title>Forgot Password</Modal.Title>
        </Modal.Header>
        <Modal.Body>
          <p>Enter your email address to reset password</p>
          {resetError && <Alert variant="danger">{resetError}</Alert>}
          {resetSuccessMessage && (
            <Alert variant="success">{resetSuccessMessage}</Alert>
          )}
          <Form
            onSubmit={(e) => {
              e.preventDefault();
              dispatch(requestPasswordReset({ email: forgotPasswordEmail }));
            }}
          >
            <Form.Control
              type="email"
              value={forgotPasswordEmail}
              onChange={(e) => setForgotPasswordEmail(e.target.value)}
              placeholder="Enter your email"
              required
              className={styles.input}
            />
            <Button
              type="submit"
              className={styles.mainButton}
              disabled={resetLoading}
            >
              {resetLoading ? "Sending..." : "Send Reset Link"}
            </Button>
          </Form>
        </Modal.Body>
      </Modal>
    </div>
  );
};

export default App;
