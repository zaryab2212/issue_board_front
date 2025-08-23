import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import { baseApi } from '../constants/baseApi';

const useDebounce = (value, delay=500) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      clearTimeout(handler);
    };
  }, [value, delay]);

  return debouncedValue;
};

const IssuesList = () => {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({
    status: '',
    priority: '',
    tags: '',
    q: '',
    sortBy: ''
  });
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0
  });

  const debouncedSearchQuery = useDebounce(filters.q, 500);
  const debouncedTagFilterQuery = useDebounce(filters.tags, 500);


  useEffect(() => {
    fetchIssues();
  }, [debouncedSearchQuery, filters.status, filters.priority, debouncedTagFilterQuery, pagination.page, pagination.limit,filters.sortBy]);

  const fetchIssues = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: pagination.page,
        limit: pagination.limit,
        ...filters,
        sortBy: filters.sortBy.split('_')[0] || 'createdAt',
        order: filters.sortBy.split('_')[1] || 'asc',
        q: debouncedSearchQuery ,
        tags:debouncedTagFilterQuery
      });

      const response = await axios.get(`${baseApi}/issues?${params}`);
      setIssues(response.data.data);
      setPagination(prev => ({ ...prev, total: response.data.total }));
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch issues');
    } finally {
      setLoading(false);
    }
  };

  const handleFilterChange = (key, value) => {
    console.log("key",key,value);
    if(key === 'sortBy'){
      setFilters(prev => ({ ...prev, sortBy: value}));
      setPagination(prev => ({ ...prev, page: 1 }));
      return;
    }
    setFilters(prev => ({ ...prev, [key]: value }));
    setPagination(prev => ({ ...prev, page: 1 }));
  };

  const handleDelete = async (id) => {
    if (window.confirm('Are you sure you want to delete this issue?')) {
      try {
        await axios.delete(`${baseApi}/issues/${id}`);
        fetchIssues();
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete issue');
      }
    }
  };

  if (loading && issues.length === 0) {
    return <div className="text-center py-12">Loading issues...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-gray-800">Issues Board</h1>
        <Link to="/create" className="btn-primary">Create New Issue</Link>
      </div>

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded">
          {error}
        </div>
      )}

      {/* Filters */}
      <div className="card p-6">
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4">
          <input
            type="text"
            placeholder="Search..."
            value={filters.q}
            onChange={(e) => handleFilterChange('q', e.target.value)}
            className="input-field col-span-2"
          />
          <select
            value={filters.status}
            onChange={(e) => handleFilterChange('status', e.target.value)}
            className="input-field"
          >
            <option value="">All Statuses</option>
            <option value="open">Open</option>
            <option value="in_progress">In Progress</option>
            <option value="done">Done</option>
          </select>
          <select
            value={filters.priority}
            onChange={(e) => handleFilterChange('priority', e.target.value)}
            className="input-field"
          >
            <option value="">All Priorities</option>
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          <select
            value={filters.sortBy}
            onChange={(e) => handleFilterChange('sortBy', e.target.value)}
            className="input-field"
          >
            <option value="createdAt_asc">{"Created -> Asc"}</option>
            <option value="createdAt_desc">{"Created -> Desc"}</option>
            <option value="priority_asc">{"Priority -> Asc"}</option>
            <option value="priority_desc">{"Priority -> Desc "}</option>

          </select>
    
          <input
            type="text"
            placeholder="Filter by tags..."
            value={filters.tags}
            onChange={(e) => handleFilterChange('tags', e.target.value)}
            className="input-field"
          />
        </div>
      </div>

      <div className="card overflow-hidden">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Title</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Priority</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tags</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Updated At</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {issues && issues?.length > 0 && issues?.map((issue) => (
              <tr key={issue._id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div className="text-sm font-medium text-gray-900">{issue.title}</div>
                  <div className="text-sm text-gray-500">{issue.description}</div>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    issue.status === 'open' ? 'bg-green-100 text-green-800' :
                    issue.status === 'in_progress' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-blue-100 text-blue-800'
                  }`}>
                    {issue.status}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className={`px-2 py-1 text-xs rounded-full ${
                    issue.priority === 'high' ? 'bg-red-100 text-red-800' :
                    issue.priority === 'medium' ? 'bg-yellow-100 text-yellow-800' :
                    'bg-green-100 text-green-800'
                  }`}>
                    {issue.priority}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <div className="flex flex-wrap gap-1">
                    {issue.tags?.map((tag, index) => (
                      <span key={index} className="px-2 py-1 text-xs bg-gray-100 text-gray-800 rounded">
                        {tag}
                      </span>
                    ))}
                  </div>
                </td>
                <td className="px-6 py-4">
                  {issue.updatedAt.split('T')[0]}
                </td>
                <td className="px-6 py-4">
                  <div className="flex space-x-2">
                    <Link to={`/edit/${issue._id}`} className="text-blue-600 hover:text-blue-900">
                      Edit
                    </Link>
                    <button onClick={() => handleDelete(issue._id)} className="text-red-600 hover:text-red-900">
                      Delete
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {pagination.total > pagination.limit && (
        <div className="flex justify-center space-x-2">
          <button
            onClick={() => setPagination(prev => ({ ...prev, page: prev.page - 1 }))}
            disabled={pagination.page === 1}
            className="px-3 py-2 border rounded disabled:opacity-50"
          >
            Previous
          </button>
          <span className="px-3 py-2">Page {pagination.page}</span>
          <button
            onClick={() => setPagination(prev => ({ ...prev, page: prev.page + 1 }))}
            disabled={pagination.page * pagination.limit >= pagination.total}
            className="px-3 py-2 border rounded disabled:opacity-50"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
};

export default IssuesList;
