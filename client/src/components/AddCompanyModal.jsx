import React, { useState, useContext, useEffect } from 'react';
import { Calendar, MapPin, Building, Upload } from 'lucide-react';
import { City } from 'country-state-city';
import CreatableSelect from 'react-select/creatable';
import { AuthContext } from '../context/AuthContext';
import { ToastContext } from '../context/ToastContext';
import Modal from './Modal';
import { useCities, useCreateCompany } from '../hooks/api';



const AddCompanyModal = ({ isOpen, onClose, onSuccess }) => {
  const [name, setName] = useState('');
  const [location, setLocation] = useState('');
  const [city, setCity] = useState('');
  const [foundedOn, setFoundedOn] = useState('');
  const [description, setDescription] = useState('');
  const [logoFile, setLogoFile] = useState(null);
  const [logoFileName, setLogoFileName] = useState('');
  const [errors, setErrors] = useState({});
  const [citySuggestions, setCitySuggestions] = useState([]);

  const { user } = useContext(AuthContext);
  const { showToast } = useContext(ToastContext);

  const { cities: dbCities, refetch: refetchCities } = useCities();
  const { createCompany, loading } = useCreateCompany();

  useEffect(() => {
    if (isOpen) {
      refetchCities();
    }
  }, [isOpen, refetchCities]);

  useEffect(() => {
    try {
      const libCities = City.getCitiesOfCountry('IN').map(c => c.name);
      const merged = Array.from(new Set([...dbCities, ...libCities]));
      merged.sort((a, b) => a.localeCompare(b));
      setCitySuggestions(merged);
    } catch (err) {
      console.error('Failed to load cities from country-state-city:', err);
      setCitySuggestions(dbCities);
    }
  }, [dbCities]);

  if (!isOpen) return null;

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setLogoFile(file);
      setLogoFileName(file.name);
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!name.trim()) {
      newErrors.name = 'Company name is required';
    } else if (name.trim().length < 3) {
      newErrors.name = 'Company name must be at least 3 characters';
    }

    if (!location.trim()) {
      newErrors.location = 'Location address is required';
    } else if (location.trim().length < 10) {
      newErrors.location = 'Address is too short (minimum 10 characters)';
    }

    if (!city.trim()) {
      newErrors.city = 'City is required';
    }

    if (!foundedOn) {
      newErrors.foundedOn = 'Founded date is required';
    } else {
      const foundedDate = new Date(foundedOn);
      const today = new Date();
      if (foundedDate > today) {
        newErrors.foundedOn = 'Founded date cannot be in the future';
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    if (!user) {
      showToast('You must be logged in to add a company', 'error');
      return;
    }

    if (!validateForm()) {
      return;
    }

    const formData = new FormData();
    formData.append('name', name.trim());
    formData.append('location', location.trim());
    formData.append('city', city.trim());
    formData.append('foundedOn', foundedOn);
    formData.append('description', description.trim());
    if (logoFile) {
      formData.append('logo', logoFile);
    }

    try {
      const data = await createCompany(formData, user.token);

      showToast('Company profile created successfully!', 'success', {
        onClose: () => {
          onSuccess(data);
          onClose();
          // Reset form
          setName('');
          setLocation('');
          setCity('');
          setFoundedOn('');
          setDescription('');
          setLogoFile(null);
          setLogoFileName('');
          setErrors({});
        }
      });
    } catch (err) {
      showToast(err.message, 'error');
    }
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title="Create Company Profile"
      maxWidth="max-w-2xl"
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5 animate-none">
          <label className="font-semibold text-xs text-slate-500">Company Name</label>
          <div className="relative">
            <Building size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="e.g. Graffersid Web Development"
              className={`w-full py-2.5 pl-10 pr-4 border rounded-2xl text-sm focus:ring-3 transition-all text-slate-800 outline-hidden bg-white ${errors.name ? 'border-red-500 focus:border-red-500 focus:ring-red-500/15' : 'border-slate-200 focus:border-primary-light focus:ring-purple-500/15'
                }`}
              value={name}
              onChange={(e) => {
                setName(e.target.value);
                if (errors.name) setErrors(prev => ({ ...prev, name: null }));
              }}
            />
          </div>
          {errors.name && (
            <span className="text-[10px] text-red-500 font-semibold ml-1 mt-0.5">{errors.name}</span>
          )}
        </div>

        <div className="flex flex-col gap-1.5 animate-none">
          <label className="font-semibold text-xs text-slate-500">Full Address / Location</label>
          <div className="relative">
            <MapPin size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              placeholder="e.g. 816, Shekhar Central, AB road, Indore (M.P.)"
              className={`w-full py-2.5 pl-10 pr-4 border rounded-2xl text-sm focus:ring-3 transition-all text-slate-800 outline-hidden bg-white ${errors.location ? 'border-red-500 focus:border-red-500 focus:ring-red-500/15' : 'border-slate-200 focus:border-primary-light focus:ring-purple-500/15'
                }`}
              value={location}
              onChange={(e) => {
                setLocation(e.target.value);
                if (errors.location) setErrors(prev => ({ ...prev, location: null }));
              }}
            />
          </div>
          {errors.location && (
            <span className="text-[10px] text-red-500 font-semibold ml-1 mt-0.5">{errors.location}</span>
          )}
        </div>

        <div className="flex gap-4">
          <div className="flex flex-col gap-1.5 flex-1 animate-none">
            <label className="font-semibold text-xs text-slate-500">City</label>
            <div className="relative">
              <MapPin size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 z-10 pointer-events-none" />
              <CreatableSelect
                isClearable
                isSearchable
                options={citySuggestions.map(cityName => ({ value: cityName, label: cityName }))}
                value={city ? { value: city, label: city } : null}
                onChange={(selectedOption) => {
                  setCity(selectedOption ? selectedOption.value : '');
                  if (errors.city) setErrors(prev => ({ ...prev, city: null }));
                }}
                placeholder="Select or search city..."
                className={`company-city-select ${errors.city ? 'company-city-select--has-error' : ''}`}
                classNamePrefix="react-select"
              />
            </div>
            {errors.city && (
              <span className="text-[10px] text-red-500 font-semibold ml-1 mt-0.5">{errors.city}</span>
            )}
          </div>

          <div className="flex flex-col gap-1.5 flex-1 animate-none">
            <label className="font-semibold text-xs text-slate-500">Founded On</label>
            <div className="relative">
              <Calendar size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400" />
              <input
                type="date"
                max={new Date().toISOString().split('T')[0]}
                className={`w-full py-2.5 pl-10 pr-4 border rounded-2xl text-sm focus:ring-3 transition-all text-slate-800 outline-hidden bg-white ${errors.foundedOn ? 'border-red-500 focus:border-red-500 focus:ring-red-500/15' : 'border-slate-200 focus:border-primary-light focus:ring-purple-500/15'
                  }`}
                value={foundedOn}
                onChange={(e) => {
                  let val = e.target.value;
                  if (val) {
                    const parts = val.split('-');
                    if (parts[0] && parts[0].length > 4) {
                      parts[0] = parts[0].slice(0, 4);
                      val = parts.join('-');
                    }
                  }
                  setFoundedOn(val);
                  if (errors.foundedOn) setErrors(prev => ({ ...prev, foundedOn: null }));
                }}
              />
            </div>
            {errors.foundedOn && (
              <span className="text-[10px] text-red-500 font-semibold ml-1 mt-0.5">{errors.foundedOn}</span>
            )}
          </div>
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="font-semibold text-xs text-slate-500">Company Description</label>
          <textarea
            placeholder="Briefly describe what this company does..."
            className="w-full p-4 border border-slate-200 rounded-2xl text-sm focus:border-primary-light focus:ring-3 focus:ring-purple-500/15 transition-all text-slate-800 outline-hidden bg-white min-h-[80px] resize-y"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label className="font-semibold text-xs text-slate-500">Company Logo (Optional)</label>
          <div className="relative border-2 border-dashed border-slate-200 p-6 rounded-2xl text-center cursor-pointer transition-all hover:border-primary-light hover:bg-purple-50/10">
            <Upload size={24} className="text-primary mx-auto mb-2" />
            <p className="text-xs font-semibold text-slate-600">
              {logoFileName || 'Click or drag image here to upload'}
            </p>
            <p className="text-[10px] text-slate-400 mt-1">
              PNG, JPG or SVG up to 5MB
            </p>
            <input
              type="file"
              accept="image/*"
              className="absolute inset-0 opacity-0 cursor-pointer"
              onChange={handleFileChange}
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-full py-3 mt-2 text-white font-bold rounded-2xl transition-all shadow-lg bg-gradient-to-r from-purple-600 to-indigo-600 shadow-purple-500/20 hover:scale-[1.02] hover:shadow-xl hover:shadow-purple-500/35 active:scale-100 disabled:opacity-50 cursor-pointer flex items-center justify-center"
        >
          {loading ? 'Creating Profile...' : 'Create Company'}
        </button>
      </form>
    </Modal>
  );
};

export default AddCompanyModal;
