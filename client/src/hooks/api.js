import { useState, useEffect, useCallback, useRef } from 'react';

const API_URL = import.meta.env.VITE_API_URL;

// Reusable api request helper to standardise fetch calls
const apiRequest = async (path, options = {}) => {
  const { headers, token, body, ...rest } = options;
  const config = { ...rest, headers: { ...headers } };
  if (body) {
    if (body instanceof FormData) {
      config.body = body;
    } else {
      config.headers['Content-Type'] = 'application/json';
      config.body = JSON.stringify(body);
    }
  }
  if (token) {
    config.headers['Authorization'] = `Bearer ${token}`;
  }

  const res = await fetch(`${API_URL}${path}`, config);
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.message || 'Request failed');
  }
  return data;
};

// Hook for minimum loading time to prevent skeleton flickering
export const useMinimumLoading = (isLoading, minTime = 400) => {
  const [loading, setLoading] = useState(isLoading);
  const startTime = useRef(null);

  useEffect(() => {
    if (isLoading) {
      startTime.current = Date.now();
      setLoading(true);
    } else if (startTime.current) {
      const elapsed = Date.now() - startTime.current;
      const remaining = minTime - elapsed;
      if (remaining > 0) {
        const timer = setTimeout(() => {
          setLoading(false);
          startTime.current = null;
        }, remaining);
        return () => clearTimeout(timer);
      }
      setLoading(false);
      startTime.current = null;
    } else {
      setLoading(false);
    }
  }, [isLoading, minTime]);

  return loading;
};

// Hook to fetch cities list
export const useCities = () => {
  const [cities, setCities] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchCities = useCallback(async () => {
    setLoading(true);
    try {
      setCities(await apiRequest('/companies/cities'));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchCities();
  }, [fetchCities]);

  return { cities, loading, error, refetch: fetchCities };
};

// Hook to fetch companies list with filter support
export const useCompanies = ({ search, city, sort } = {}) => {
  const [companies, setCompanies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCompanies = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const query = new URLSearchParams();
      if (search) query.append('search', search);
      if (city && city !== 'All') query.append('city', city);
      if (sort) query.append('sort', sort);
      setCompanies(await apiRequest(`/companies?${query.toString()}`));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [search, city, sort]);

  useEffect(() => {
    fetchCompanies();
  }, [fetchCompanies]);

  return { companies, loading, error, refetch: fetchCompanies };
};

// Hook to create a company profile
export const useCreateCompany = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const createCompany = useCallback(async (formData, token) => {
    setLoading(true);
    setError(null);
    try {
      return await apiRequest('/companies', { method: 'POST', body: formData, token });
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { createCompany, loading, error };
};

// Hook to fetch details of a specific company
export const useCompanyDetails = (id) => {
  const [company, setCompany] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchCompanyDetails = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    try {
      setCompany(await apiRequest(`/companies/${id}`));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchCompanyDetails();
  }, [fetchCompanyDetails]);

  return { company, loading, error, refetch: fetchCompanyDetails };
};

// Hook to fetch reviews list
export const useReviews = (companyId, { sort } = {}) => {
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchReviews = useCallback(async () => {
    if (!companyId) return;
    setLoading(true);
    try {
      setReviews(await apiRequest(`/reviews/${companyId}?sort=${sort}`));
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }, [companyId, sort]);

  useEffect(() => {
    fetchReviews();
  }, [fetchReviews]);

  return { reviews, loading, error, refetch: fetchReviews, setReviews };
};

// Hook to create a review
export const useCreateReview = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const createReview = useCallback(async (companyId, reviewData, token) => {
    setLoading(true);
    setError(null);
    try {
      return await apiRequest(`/reviews/${companyId}`, { method: 'POST', body: reviewData, token });
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { createReview, loading, error };
};

// Hook to like a review
export const useLikeReview = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const likeReview = useCallback(async (reviewId, token) => {
    setLoading(true);
    setError(null);
    try {
      return await apiRequest(`/reviews/${reviewId}/like`, { method: 'POST', token });
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { likeReview, loading, error };
};

// Hook to handle login and registration actions
export const useAuthActions = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const authAction = useCallback(async (mode, payload) => {
    setLoading(true);
    setError(null);
    try {
      return await apiRequest(`/users/${mode === 'login' ? 'login' : 'signup'}`, { method: 'POST', body: payload });
    } catch (err) {
      setError(err.message);
      throw err;
    } finally {
      setLoading(false);
    }
  }, []);

  return { authAction, loading, error };
};
