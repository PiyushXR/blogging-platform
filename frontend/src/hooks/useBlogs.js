import { useState, useEffect, useCallback, useRef } from 'react';
import blogService from '../services/blogService';
import { extractError } from '../utils/helpers';

export function useBlogs(initialParams = {}) {
  const [blogs, setBlogs]         = useState([]);
  const [pagination, setPagination] = useState(null);
  const [loading, setLoading]     = useState(true);
  const [error, setError]         = useState(null);
  const [params, setParams]       = useState(initialParams);

  // Use a ref to avoid stale closure issues with abort controller
  const abortRef = useRef(null);

  const fetchBlogs = useCallback(async (queryParams) => {
    // Cancel previous in-flight request
    if (abortRef.current) abortRef.current.abort();
    abortRef.current = new AbortController();

    setLoading(true);
    setError(null);
    try {
      const { data } = await blogService.getAll(queryParams);
      setBlogs(data.data.blogs);
      setPagination(data.data.pagination);
    } catch (err) {
      if (err.name !== 'CanceledError' && err.name !== 'AbortError') {
        setError(extractError(err));
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBlogs(params);
    return () => abortRef.current?.abort();
  }, [params, fetchBlogs]);

  const refetch = useCallback((newParams) => {
    setParams((prev) => ({ ...prev, ...newParams }));
  }, []);

  return { blogs, pagination, loading, error, params, refetch };
}
