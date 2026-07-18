import React, { useEffect, useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../utils/axios';
import { TreeEmployee } from '../types';
import { ChevronDown, ChevronRight, Users } from 'lucide-react';

const Organization: React.FC = () => {
  const [tree, setTree] = useState<TreeEmployee[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedNodes, setExpandedNodes] = useState<Set<string>>(new Set());

  useEffect(() => {
    fetchOrganizationTree();
  }, []);

  const fetchOrganizationTree = async () => {
    try {
      const response = await api.get('/organization/tree');
      setTree(response.data.tree);
    } catch (error) {
      console.error('Error fetching organization tree:', error);
    } finally {
      setLoading(false);
    }
  };

  const toggleNode = (nodeId: string) => {
    const newExpanded = new Set(expandedNodes);
    if (newExpanded.has(nodeId)) {
      newExpanded.delete(nodeId);
    } else {
      newExpanded.add(nodeId);
    }
    setExpandedNodes(newExpanded);
  };

  const renderTreeNode = (node: TreeEmployee, level: number = 0) => {
    const isExpanded = expandedNodes.has(node._id);
    const hasChildren = node.children && node.children.length > 0;

    return (
      <div key={node._id} className="ml-4">
        <div
          className="flex items-center gap-2 py-2 px-3 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg cursor-pointer transition-colors"
          style={{ marginLeft: `${level * 20}px` }}
          onClick={() => hasChildren && toggleNode(node._id)}
        >
          {hasChildren ? (
            isExpanded ? (
              <ChevronDown size={16} className="text-gray-500" />
            ) : (
              <ChevronRight size={16} className="text-gray-500" />
            )
          ) : (
            <div className="w-4" />
          )}
          
          <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
            <span className="text-blue-600 dark:text-blue-400 font-semibold text-sm">
              {node.name.charAt(0).toUpperCase()}
            </span>
          </div>
          
          <div className="flex-1">
            <p className="font-medium text-gray-800 dark:text-white">{node.name}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">{node.designation}</p>
          </div>

          <div className="text-right">
            <p className="text-xs text-gray-500 dark:text-gray-400">{node.department}</p>
            <p className="text-xs text-gray-500 dark:text-gray-400">{node.employeeId}</p>
          </div>
        </div>

        {isExpanded && hasChildren && (
          <div>
            {node.children.map((child) => renderTreeNode(child, level + 1))}
          </div>
        )}
      </div>
    );
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-gray-800 dark:text-white">Organization Hierarchy</h1>
        <p className="text-gray-600 dark:text-gray-400 mt-1">View the organizational structure</p>
      </div>

      <div className="card">
        {tree.length === 0 ? (
          <div className="text-center py-12">
            <Users size={48} className="mx-auto text-gray-400 mb-4" />
            <p className="text-gray-500 dark:text-gray-400">No employees in the organization</p>
          </div>
        ) : (
          <div className="space-y-2">
            {tree.map((node) => renderTreeNode(node))}
          </div>
        )}
      </div>
    </div>
  );
};

export default Organization;
