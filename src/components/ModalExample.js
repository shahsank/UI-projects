import React, { useState, useEffect, useRef } from 'react';
import './ModalExample.css';

const ModalExample = () => {
  const [modals, setModals] = useState({
    simple: false,
    form: false,
    confirmation: false,
    image: false,
    nested: false,
  });
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    message: '',
  });
  const [nestedModal, setNestedModal] = useState(false);

  const modalRefs = useRef({});

  // Close modal on escape key
  useEffect(() => {
    const handleEscape = e => {
      if (e.key === 'Escape') {
        closeAllModals();
      }
    };

    document.addEventListener('keydown', handleEscape);
    return () => document.removeEventListener('keydown', handleEscape);
  }, []);

  // Close modal on backdrop click
  const handleBackdropClick = (e, modalType) => {
    if (e.target === e.currentTarget) {
      closeModal(modalType);
    }
  };

  const openModal = modalType => {
    setModals(prev => ({ ...prev, [modalType]: true }));
    document.body.style.overflow = 'hidden';
  };

  const closeModal = modalType => {
    setModals(prev => ({ ...prev, [modalType]: false }));
    document.body.style.overflow = 'unset';
  };

  const closeAllModals = () => {
    setModals({
      simple: false,
      form: false,
      confirmation: false,
      image: false,
      nested: false,
    });
    setNestedModal(false);
    document.body.style.overflow = 'unset';
  };

  const handleFormSubmit = e => {
    e.preventDefault();
    console.log('Form submitted:', formData);
    alert('Form submitted successfully!');
    setFormData({ name: '', email: '', message: '' });
    closeModal('form');
  };

  const handleFormChange = e => {
    setFormData(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const handleConfirmation = () => {
    alert('Action confirmed!');
    closeModal('confirmation');
  };

  const openNestedModal = () => {
    setNestedModal(true);
  };

  const closeNestedModal = () => {
    setNestedModal(false);
  };

  return (
    <div className="modal-example">
      <div className="modal-header">
        <h2>Modal System Examples</h2>
        <p>Click on any button to see different types of modals</p>
      </div>

      <div className="modal-buttons">
        <button
          className="modal-btn simple"
          onClick={() => openModal('simple')}
        >
          Simple Modal
        </button>

        <button className="modal-btn form" onClick={() => openModal('form')}>
          Form Modal
        </button>

        <button
          className="modal-btn confirmation"
          onClick={() => openModal('confirmation')}
        >
          Confirmation Modal
        </button>

        <button className="modal-btn image" onClick={() => openModal('image')}>
          Image Modal
        </button>

        <button
          className="modal-btn nested"
          onClick={() => openModal('nested')}
        >
          Nested Modal
        </button>
      </div>

      {/* Simple Modal */}
      {modals.simple && (
        <div
          className="modal-backdrop"
          onClick={e => handleBackdropClick(e, 'simple')}
        >
          <div
            className="modal-content simple-modal"
            ref={el => (modalRefs.current.simple = el)}
          >
            <div className="modal-header">
              <h3>Simple Modal</h3>
              <button
                className="close-btn"
                onClick={() => closeModal('simple')}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <p>
                This is a simple modal with basic content. You can close it by
                clicking the X button, clicking outside the modal, or pressing
                the Escape key.
              </p>
              <p>
                This demonstrates basic modal functionality with backdrop click
                handling and keyboard support.
              </p>
            </div>
            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                onClick={() => closeModal('simple')}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Form Modal */}
      {modals.form && (
        <div
          className="modal-backdrop"
          onClick={e => handleBackdropClick(e, 'form')}
        >
          <div
            className="modal-content form-modal"
            ref={el => (modalRefs.current.form = el)}
          >
            <div className="modal-header">
              <h3>Contact Form</h3>
              <button className="close-btn" onClick={() => closeModal('form')}>
                ×
              </button>
            </div>
            <form onSubmit={handleFormSubmit} className="modal-body">
              <div className="form-group">
                <label htmlFor="name">Name:</label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleFormChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="email">Email:</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleFormChange}
                  required
                />
              </div>
              <div className="form-group">
                <label htmlFor="message">Message:</label>
                <textarea
                  id="message"
                  name="message"
                  value={formData.message}
                  onChange={handleFormChange}
                  rows="4"
                  required
                />
              </div>
            </form>
            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                onClick={() => closeModal('form')}
              >
                Cancel
              </button>
              <button className="btn btn-primary" onClick={handleFormSubmit}>
                Submit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Confirmation Modal */}
      {modals.confirmation && (
        <div
          className="modal-backdrop"
          onClick={e => handleBackdropClick(e, 'confirmation')}
        >
          <div
            className="modal-content confirmation-modal"
            ref={el => (modalRefs.current.confirmation = el)}
          >
            <div className="modal-header">
              <h3>Confirm Action</h3>
              <button
                className="close-btn"
                onClick={() => closeModal('confirmation')}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <div className="confirmation-icon">⚠️</div>
              <p>
                Are you sure you want to perform this action? This cannot be
                undone.
              </p>
            </div>
            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                onClick={() => closeModal('confirmation')}
              >
                Cancel
              </button>
              <button className="btn btn-danger" onClick={handleConfirmation}>
                Confirm
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Image Modal */}
      {modals.image && (
        <div
          className="modal-backdrop"
          onClick={e => handleBackdropClick(e, 'image')}
        >
          <div
            className="modal-content image-modal"
            ref={el => (modalRefs.current.image = el)}
          >
            <div className="modal-header">
              <h3>Image Preview</h3>
              <button className="close-btn" onClick={() => closeModal('image')}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <img
                src="https://picsum.photos/600/400"
                alt="Random placeholder"
                className="modal-image"
              />
              <p>
                This is a sample image modal. You can display any image content
                here.
              </p>
            </div>
            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                onClick={() => closeModal('image')}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Nested Modal */}
      {modals.nested && (
        <div
          className="modal-backdrop"
          onClick={e => handleBackdropClick(e, 'nested')}
        >
          <div
            className="modal-content nested-modal"
            ref={el => (modalRefs.current.nested = el)}
          >
            <div className="modal-header">
              <h3>Parent Modal</h3>
              <button
                className="close-btn"
                onClick={() => closeModal('nested')}
              >
                ×
              </button>
            </div>
            <div className="modal-body">
              <p>
                This is a parent modal. You can open a nested modal from here.
              </p>
              <button className="btn btn-primary" onClick={openNestedModal}>
                Open Nested Modal
              </button>
            </div>
            <div className="modal-footer">
              <button
                className="btn btn-secondary"
                onClick={() => closeModal('nested')}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Nested Modal Content */}
      {nestedModal && (
        <div className="modal-backdrop nested-backdrop">
          <div className="modal-content nested-content">
            <div className="modal-header">
              <h3>Nested Modal</h3>
              <button className="close-btn" onClick={closeNestedModal}>
                ×
              </button>
            </div>
            <div className="modal-body">
              <p>
                This is a nested modal that appears on top of the parent modal.
              </p>
              <p>
                Notice how the backdrop is darker and the modal is positioned
                differently.
              </p>
            </div>
            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={closeNestedModal}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ModalExample;
