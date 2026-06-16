import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { MapPin, Plus, ArrowUpDown, X } from 'lucide-react';
import StarRating from '../components/StarRating';
import AddCompanyModal from '../components/AddCompanyModal';
import { AuthContext } from '../context/AuthContext';
import AuthModal from '../components/AuthModal';
import Select, { components } from 'react-select';
import { useCities, useCompanies, useMinimumLoading } from '../hooks/api';
import { HomeCompanySkeleton } from '../components/Skeletons';

const CityDropdownIndicator = (props) => (
  <components.DropdownIndicator {...props}>
    <MapPin size={18} className="text-purple-600" />
  </components.DropdownIndicator>
);

const SortDropdownIndicator = (props) => (
  <components.DropdownIndicator {...props}>
    <ArrowUpDown size={14} className="text-slate-400" />
  </components.DropdownIndicator>
);

const Home = ({ searchVal }) => {
  const [selectedCity, setSelectedCity] = useState('');
  const [sortBy, setSortBy] = useState('Newest');
  const [debouncedSearch, setDebouncedSearch] = useState(searchVal);

  // Modals state
  const [addCompanyOpen, setAddCompanyOpen] = useState(false);
  const [authOpen, setAuthOpen] = useState(false);

  const { user } = useContext(AuthContext);
  const navigate = useNavigate();

  // Debounce search values to improve API query performance
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchVal);
    }, 300);

    return () => {
      clearTimeout(handler);
    };
  }, [searchVal]);

  // Use custom hooks for API calls
  const { cities, refetch: refetchCities } = useCities();
  const { companies, loading: rawLoading, error, refetch: refetchCompanies } = useCompanies({
    search: debouncedSearch,
    city: selectedCity,
    sort: sortBy
  });
  const loading = useMinimumLoading(rawLoading);

  const handleFindCompany = (e) => {
    e.preventDefault();
    refetchCompanies();
  };

  const handleAddCompanyClick = () => {
    if (!user) {
      setAuthOpen(true);
    } else {
      setAddCompanyOpen(true);
    }
  };

  const handleAddCompanySuccess = () => {
    refetchCompanies();
    refetchCities();
  };

  return (
    <main className="max-w-7xl mx-auto px-6 py-10 animate-fade-in">
      {/* Search & Filter Section */}
      <section className="w-full">
        <form onSubmit={handleFindCompany} className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-slate-200 pb-8 mb-6">
          
          <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-6 flex-1 w-full">
            {/* Select City Filter */}
            <div className="flex flex-col gap-1.5 w-full sm:w-80">
              <span className="text-xs font-semibold text-slate-500">Select City</span>
              <div className="w-full">
                <Select
                  options={[
                    { value: '', label: 'Select location...' },
                    { value: 'All', label: 'All Cities' },
                    ...cities.map((city) => ({ value: city, label: city })),
                  ]}
                  value={
                    selectedCity
                      ? { value: selectedCity, label: selectedCity === 'All' ? 'All Cities' : selectedCity }
                      : { value: '', label: 'Select location...' }
                  }
                  onChange={(selected) => setSelectedCity(selected ? selected.value : '')}
                  placeholder="Select location..."
                  className="city-select"
                  classNamePrefix="react-select"
                  components={{ DropdownIndicator: CityDropdownIndicator }}
                  isSearchable={true}
                  isClearable={selectedCity !== ''}
                />
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex flex-col sm:flex-row gap-4">
              <button type="submit" className="bg-gradient-to-r from-purple-700 to-indigo-700 text-white font-bold py-2.5 px-6 rounded-lg shadow-md hover:scale-[1.01] active:scale-100 transition-all cursor-pointer text-sm whitespace-nowrap">
                Find Company
              </button>
              <button
                type="button"
                onClick={handleAddCompanyClick}
                className="bg-gradient-to-r from-purple-700 to-purple-600 text-white font-bold py-2.5 px-6 rounded-lg shadow-md hover:scale-[1.01] active:scale-100 transition-all cursor-pointer text-sm whitespace-nowrap flex items-center justify-center gap-1"
              >
                <Plus size={16} />
                <span>Add Company</span>
              </button>
            </div>
          </div>

          {/* Sort Dropdown */}
          <div className="flex flex-col gap-1.5 w-full md:w-36 shrink-0">
            <span className="text-xs font-semibold text-slate-500">Sort:</span>
            <Select
              options={[
                { value: 'Name', label: 'Name' },
                { value: 'Rating', label: 'Rating' },
                { value: 'Newest', label: 'Newest' },
                { value: 'Founded', label: 'Founded' },
              ]}
              value={{ value: sortBy, label: sortBy }}
              onChange={(selected) => setSortBy(selected ? selected.value : 'Name')}
              className="sort-select-home"
              classNamePrefix="react-select"
              components={{ DropdownIndicator: SortDropdownIndicator }}
              isSearchable={false}
            />
          </div>

        </form>
      </section>

      {/* Result Found text */}
      <div className="mb-6">
        <p className="text-xs font-semibold text-slate-400">
          Result Found: {companies.length}
        </p>
      </div>

      {/* Company cards list */}
      <section className="flex flex-col gap-5">
        {loading ? (
          <div className="flex flex-col gap-5">
            <HomeCompanySkeleton />
            <HomeCompanySkeleton />
            <HomeCompanySkeleton />
          </div>
        ) : error ? (
          <div className="text-center py-12 text-red-500 font-medium">
            Error: {error}
          </div>
        ) : companies.length === 0 ? (
          <div className="text-center py-16 px-6 bg-white rounded-2xl border border-slate-100 text-slate-500 font-medium">
            No companies found matching the search criteria. Try adding one!
          </div>
        ) : (
          companies.map((company) => {
            const serverUrl = import.meta.env.VITE_SERVER_URL || (import.meta.env.VITE_API_URL ? import.meta.env.VITE_API_URL.replace('/api', '') : 'http://localhost:5000');
            const displayLogo = company.logo.startsWith('/') 
              ? `${serverUrl}${company.logo}` 
              : company.logo;

            return (
              <div
                key={company._id}
                className="bg-white rounded-2xl border border-slate-100 p-6 flex flex-col md:flex-row md:items-center justify-between gap-6 shadow-xs hover:-translate-y-0.5 hover:shadow-md transition-all relative overflow-hidden"
              >
                {/* Logo and info */}
                <div className="flex flex-col sm:flex-row items-center sm:items-start md:items-center gap-6 flex-1 w-full text-center sm:text-left">
                  <img
                    src={displayLogo}
                    alt={company.name}
                    className="w-[88px] h-[88px] rounded-xl object-cover border border-slate-100 bg-slate-50 shrink-0"
                    onError={(e) => {
                      e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(company.name.substring(0, 2))}&background=random&color=fff&size=128`;
                    }}
                  />
                  <div className="flex flex-col gap-1 w-full">
                    <h3
                      onClick={() => navigate(`/company/${company._id}`)}
                      className="text-lg font-bold text-slate-900 cursor-pointer hover:text-purple-600 transition-colors inline-block"
                    >
                      {company.name}
                    </h3>
                    <p className="text-xs text-slate-500 flex items-center justify-center sm:justify-start gap-1">
                      <MapPin size={14} className="text-slate-400" />
                      <span>{company.location}</span>
                    </p>
                    <div className="flex items-center justify-center sm:justify-start gap-2 mt-2">
                      <span className="font-extrabold text-sm text-slate-800">{company.averageRating}</span>
                      <StarRating rating={company.averageRating} size={15} />
                      {company.totalReviews > 0 && (
                        <span className="text-xs text-slate-400 font-semibold ml-1">
                          {company.totalReviews} Reviews
                        </span>
                      )}
                    </div>
                    {company.description && (
                      <p className="text-xs text-slate-500 mt-2 line-clamp-2 leading-relaxed max-w-2xl text-left">
                        {company.description}
                      </p>
                    )}
                  </div>
                </div>

                {/* Date & Button */}
                <div className="flex flex-row md:flex-col items-center md:items-end justify-between md:justify-center gap-6 border-t border-slate-100 md:border-t-0 pt-4 md:pt-0 w-full md:w-auto shrink-0 md:h-[88px]">
                  <span className="text-xs text-slate-400 font-semibold whitespace-nowrap">
                    Founded on {new Date(company.foundedOn).toLocaleDateString('en-GB', { day: '2-digit', month: '2-digit', year: 'numeric' }).replace(/\//g, '-')}
                  </span>
                  <button
                    onClick={() => navigate(`/company/${company._id}`)}
                    className="bg-[#2d2d2d] hover:bg-[#1a1a1a] text-white font-bold py-2.5 px-6 rounded-lg transition-colors cursor-pointer text-xs"
                  >
                    Detail Review
                  </button>
                </div>
              </div>
            );
          })
        )}
      </section>

      {/* Add Company Modal */}
      <AddCompanyModal
        isOpen={addCompanyOpen}
        onClose={() => setAddCompanyOpen(false)}
        onSuccess={handleAddCompanySuccess}
      />

      {/* Fallback Auth Modal */}
      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        initialMode="login"
      />
    </main>
  );
};

export default Home;
