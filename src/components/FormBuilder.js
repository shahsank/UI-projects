import React, { useState, useCallback } from 'react';
import './FormBuilder.css';

const FormBuilder = () => {
  const [formFields, setFormFields] = useState([]);
  const [formData, setFormData] = useState({});
  const [formErrors, setFormErrors] = useState({});
  const [isPreviewMode, setIsPreviewMode] = useState(false);
  const [formTitle, setFormTitle] = useState('Dynamic Form');

  const fieldTypes = [
    { value: 'text', label: 'Text Input' },
    { value: 'email', label: 'Email Input' },
    { value: 'number', label: 'Number Input' },
    { value: 'textarea', label: 'Text Area' },
    { value: 'select', label: 'Dropdown' },
    { value: 'checkbox', label: 'Checkbox' },
    { value: 'radio', label: 'Radio Buttons' },
    { value: 'date', label: 'Date Input' },
    { value: 'password', label: 'Password Input' },
  ];

  const addField = useCallback(() => {
    const newField = {
      id: Date.now(),
      type: 'text',
      label: 'New Field',
      placeholder: '',
      required: false,
      options: [], // For select and radio
      validation: {
        minLength: '',
        maxLength: '',
        pattern: '',
      },
    };
    setFormFields(prev => [...prev, newField]);
  }, []);

  const removeField = useCallback(fieldId => {
    setFormFields(prev => prev.filter(field => field.id !== fieldId));
    setFormData(prev => {
      const newData = { ...prev };
      delete newData[fieldId];
      return newData;
    });
    setFormErrors(prev => {
      const newErrors = { ...prev };
      delete newErrors[fieldId];
      return newErrors;
    });
  }, []);

  const updateField = useCallback((fieldId, updates) => {
    setFormFields(prev =>
      prev.map(field =>
        field.id === fieldId ? { ...field, ...updates } : field
      )
    );
  }, []);

  const addOption = useCallback(fieldId => {
    setFormFields(prev =>
      prev.map(field =>
        field.id === fieldId
          ? {
              ...field,
              options: [...field.options, `Option ${field.options.length + 1}`],
            }
          : field
      )
    );
  }, []);

  const removeOption = useCallback((fieldId, optionIndex) => {
    setFormFields(prev =>
      prev.map(field =>
        field.id === fieldId
          ? {
              ...field,
              options: field.options.filter(
                (_, index) => index !== optionIndex
              ),
            }
          : field
      )
    );
  }, []);

  const updateOption = useCallback((fieldId, optionIndex, value) => {
    setFormFields(prev =>
      prev.map(field =>
        field.id === fieldId
          ? {
              ...field,
              options: field.options.map((option, index) =>
                index === optionIndex ? value : option
              ),
            }
          : field
      )
    );
  }, []);

  const handleFormDataChange = useCallback(
    (fieldId, value) => {
      setFormData(prev => ({ ...prev, [fieldId]: value }));
      // Clear error when user starts typing
      if (formErrors[fieldId]) {
        setFormErrors(prev => ({ ...prev, [fieldId]: '' }));
      }
    },
    [formErrors]
  );

  const validateField = useCallback((field, value) => {
    if (field.required && (!value || value.trim() === '')) {
      return 'This field is required';
    }

    if (value && field.validation) {
      if (
        field.validation.minLength &&
        value.length < parseInt(field.validation.minLength)
      ) {
        return `Minimum length is ${field.validation.minLength} characters`;
      }
      if (
        field.validation.maxLength &&
        value.length > parseInt(field.validation.maxLength)
      ) {
        return `Maximum length is ${field.validation.maxLength} characters`;
      }
      if (
        field.validation.pattern &&
        !new RegExp(field.validation.pattern).test(value)
      ) {
        return 'Invalid format';
      }
    }

    if (
      field.type === 'email' &&
      value &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)
    ) {
      return 'Invalid email format';
    }

    if (field.type === 'number' && value && isNaN(value)) {
      return 'Must be a number';
    }

    return '';
  }, []);

  const handleSubmit = useCallback(
    e => {
      e.preventDefault();
      const errors = {};
      let hasErrors = false;

      formFields.forEach(field => {
        const value = formData[field.id] || '';
        const error = validateField(field, value);
        if (error) {
          errors[field.id] = error;
          hasErrors = true;
        }
      });

      setFormErrors(errors);

      if (!hasErrors) {
        console.log('Form submitted:', formData);
        alert('Form submitted successfully!');
        setFormData({});
      }
    },
    [formFields, formData, validateField]
  );

  const renderFieldBuilder = field => (
    <div key={field.id} className="field-builder">
      <div className="field-header">
        <h4>Field: {field.label}</h4>
        <button className="remove-btn" onClick={() => removeField(field.id)}>
          Remove
        </button>
      </div>

      <div className="field-config">
        <div className="config-row">
          <div className="config-group">
            <label>Field Type:</label>
            <select
              value={field.type}
              onChange={e => updateField(field.id, { type: e.target.value })}
            >
              {fieldTypes.map(type => (
                <option key={type.value} value={type.value}>
                  {type.label}
                </option>
              ))}
            </select>
          </div>

          <div className="config-group">
            <label>Label:</label>
            <input
              type="text"
              value={field.label}
              onChange={e => updateField(field.id, { label: e.target.value })}
              placeholder="Field label"
            />
          </div>
        </div>

        <div className="config-row">
          <div className="config-group">
            <label>Placeholder:</label>
            <input
              type="text"
              value={field.placeholder}
              onChange={e =>
                updateField(field.id, { placeholder: e.target.value })
              }
              placeholder="Placeholder text"
            />
          </div>

          <div className="config-group">
            <label>
              <input
                type="checkbox"
                checked={field.required}
                onChange={e =>
                  updateField(field.id, { required: e.target.checked })
                }
              />
              Required
            </label>
          </div>
        </div>

        {/* Options for select and radio */}
        {(field.type === 'select' || field.type === 'radio') && (
          <div className="options-config">
            <label>Options:</label>
            {field.options.map((option, index) => (
              <div key={index} className="option-row">
                <input
                  type="text"
                  value={option}
                  onChange={e => updateOption(field.id, index, e.target.value)}
                  placeholder={`Option ${index + 1}`}
                />
                <button
                  className="remove-option-btn"
                  onClick={() => removeOption(field.id, index)}
                >
                  ×
                </button>
              </div>
            ))}
            <button
              className="add-option-btn"
              onClick={() => addOption(field.id)}
            >
              Add Option
            </button>
          </div>
        )}

        {/* Validation rules */}
        <div className="validation-config">
          <label>Validation Rules:</label>
          <div className="validation-row">
            <div className="validation-group">
              <label>Min Length:</label>
              <input
                type="number"
                value={field.validation.minLength}
                onChange={e =>
                  updateField(field.id, {
                    validation: {
                      ...field.validation,
                      minLength: e.target.value,
                    },
                  })
                }
                placeholder="Min length"
              />
            </div>
            <div className="validation-group">
              <label>Max Length:</label>
              <input
                type="number"
                value={field.validation.maxLength}
                onChange={e =>
                  updateField(field.id, {
                    validation: {
                      ...field.validation,
                      maxLength: e.target.value,
                    },
                  })
                }
                placeholder="Max length"
              />
            </div>
            <div className="validation-group">
              <label>Pattern (Regex):</label>
              <input
                type="text"
                value={field.validation.pattern}
                onChange={e =>
                  updateField(field.id, {
                    validation: {
                      ...field.validation,
                      pattern: e.target.value,
                    },
                  })
                }
                placeholder="Regular expression"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );

  const renderFormField = field => {
    const value = formData[field.id] || '';
    const error = formErrors[field.id];

    return (
      <div key={field.id} className="form-field">
        <label className={field.required ? 'required' : ''}>
          {field.label}
          {field.required && <span className="required-mark">*</span>}
        </label>

        {field.type === 'textarea' ? (
          <textarea
            value={value}
            onChange={e => handleFormDataChange(field.id, e.target.value)}
            placeholder={field.placeholder}
            rows="4"
          />
        ) : field.type === 'select' ? (
          <select
            value={value}
            onChange={e => handleFormDataChange(field.id, e.target.value)}
          >
            <option value="">Select an option</option>
            {field.options.map((option, index) => (
              <option key={index} value={option}>
                {option}
              </option>
            ))}
          </select>
        ) : field.type === 'checkbox' ? (
          <div className="checkbox-group">
            <input
              type="checkbox"
              id={field.id}
              checked={value === 'true'}
              onChange={e =>
                handleFormDataChange(field.id, e.target.checked.toString())
              }
            />
            <label htmlFor={field.id}>
              {field.placeholder || 'Check this box'}
            </label>
          </div>
        ) : field.type === 'radio' ? (
          <div className="radio-group">
            {field.options.map((option, index) => (
              <div key={index} className="radio-option">
                <input
                  type="radio"
                  id={`${field.id}-${index}`}
                  name={field.id}
                  value={option}
                  checked={value === option}
                  onChange={e => handleFormDataChange(field.id, e.target.value)}
                />
                <label htmlFor={`${field.id}-${index}`}>{option}</label>
              </div>
            ))}
          </div>
        ) : (
          <input
            type={field.type}
            value={value}
            onChange={e => handleFormDataChange(field.id, e.target.value)}
            placeholder={field.placeholder}
          />
        )}

        {error && <div className="field-error">{error}</div>}
      </div>
    );
  };

  return (
    <div className="form-builder">
      <div className="builder-header">
        <h2>Dynamic Form Builder</h2>
        <div className="mode-toggle">
          <button
            className={`toggle-btn ${!isPreviewMode ? 'active' : ''}`}
            onClick={() => setIsPreviewMode(false)}
          >
            Builder
          </button>
          <button
            className={`toggle-btn ${isPreviewMode ? 'active' : ''}`}
            onClick={() => setIsPreviewMode(true)}
          >
            Preview
          </button>
        </div>
      </div>

      {!isPreviewMode ? (
        <div className="builder-mode">
          <div className="form-title-config">
            <label>Form Title:</label>
            <input
              type="text"
              value={formTitle}
              onChange={e => setFormTitle(e.target.value)}
              placeholder="Enter form title"
            />
          </div>

          <div className="add-field-section">
            <button className="add-field-btn" onClick={addField}>
              + Add Field
            </button>
          </div>

          <div className="fields-list">
            {formFields.length === 0 ? (
              <div className="empty-state">
                <p>No fields added yet. Click "Add Field" to get started!</p>
              </div>
            ) : (
              formFields.map(renderFieldBuilder)
            )}
          </div>
        </div>
      ) : (
        <div className="preview-mode">
          <form onSubmit={handleSubmit} className="dynamic-form">
            <h3>{formTitle}</h3>

            {formFields.length === 0 ? (
              <div className="empty-form">
                <p>
                  No fields to display. Switch to Builder mode to add fields.
                </p>
              </div>
            ) : (
              <>
                {formFields.map(renderFormField)}
                <div className="form-actions">
                  <button type="submit" className="submit-btn">
                    Submit Form
                  </button>
                  <button
                    type="button"
                    className="reset-btn"
                    onClick={() => setFormData({})}
                  >
                    Reset
                  </button>
                </div>
              </>
            )}
          </form>
        </div>
      )}
    </div>
  );
};

export default FormBuilder;
