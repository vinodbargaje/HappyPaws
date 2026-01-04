import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Heart, LogOut, Users, TrendingUp, DollarSign, Calendar, Search, Eye, Ban, CheckCircle, Filter } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

export default function AdminDashboard() {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [users, setUsers] = useState([]);
  const [filteredUsers, setFilteredUsers] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [roleFilter, setRoleFilter] = useState('all');
  const [planFilter, setPlanFilter] = useState('all');
  const [selectedUser, setSelectedUser] = useState(null);
  const [showUserModal, setShowUserModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    if (user?.role !== 'admin') {
      toast.error('Admin access required');
      navigate('/');
    } else {
      fetchData();
    }
  }, [user]);

  useEffect(() => {
    filterUsers();
  }, [users, searchQuery, roleFilter, planFilter]);

  const fetchData = async () => {
    try {
      const [statsRes, usersRes, paymentsRes] = await Promise.all([
        axios.get(`${API}/admin/stats`),
        axios.get(`${API}/admin/users`),
        axios.get(`${API}/admin/payments`)
      ]);
      setStats(statsRes.data);
      setUsers(usersRes.data);
      setPayments(paymentsRes.data);
    } catch (error) {
      toast.error('Failed to load admin data');
    } finally {
      setLoading(false);
    }
  };

  const filterUsers = () => {
    let filtered = [...users];

    if (searchQuery) {
      filtered = filtered.filter(u =>
        u.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        u.email.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (roleFilter !== 'all') {
      filtered = filtered.filter(u => u.role === roleFilter);
    }

    if (planFilter !== 'all') {
      filtered = filtered.filter(u => u.plan === planFilter);
    }

    setFilteredUsers(filtered);
  };

  const handleViewUser = (user) => {
    setSelectedUser(user);
    setShowUserModal(true);
  };

  const handleSuspendUser = async (userId, currentStatus) => {
    try {
      await axios.put(`${API}/admin/users/${userId}/suspend`, {
        suspended: !currentStatus
      });
      toast.success(`User ${!currentStatus ? 'suspended' : 'activated'} successfully`);
      fetchData();
    } catch (error) {
      toast.error('Failed to update user status');
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    toast.success('Logged out successfully');
  };

  if (loading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  const totalRevenue = payments.filter(p => p.status === 'completed').reduce((sum, p) => sum + (p.amount / 100), 0);

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFFDF9] via-[#FFF5F0] to-[#F0F4F8]">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-white/70 border-b border-orange-100/50">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/admin" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center">
              <Heart className="w-6 h-6 text-white" fill="white" />
            </div>
            <span className="text-2xl font-fredoka font-bold text-foreground">PetConnect Admin</span>
          </Link>
          <Button variant="ghost" onClick={handleLogout} className="rounded-full" data-testid="logout-btn">
            <LogOut className="w-5 h-5 mr-2" />
            Logout
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-fredoka font-bold mb-2" data-testid="admin-welcome">
            Admin Dashboard
          </h1>
          <p className="text-muted-foreground font-quicksand">Manage users and monitor platform analytics</p>
        </div>

        {/* Stats Cards */}
        <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          <div className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-orange-100/50 bg-white p-6" data-testid="total-users-card">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <Users className="w-6 h-6 text-primary" />
              </div>
            </div>
            <h3 className="font-nunito font-bold text-sm mb-1 text-muted-foreground">Total Users</h3>
            <p className="text-3xl font-fredoka font-bold text-primary">{stats?.total_users || 0}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {stats?.pet_owners || 0} owners • {stats?.pet_caregivers || 0} caregivers
            </p>
          </div>

          <div className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-orange-100/50 bg-white p-6" data-testid="revenue-card">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-secondary/10 rounded-full flex items-center justify-center">
                <DollarSign className="w-6 h-6 text-secondary" />
              </div>
            </div>
            <h3 className="font-nunito font-bold text-sm mb-1 text-muted-foreground">Revenue</h3>
            <p className="text-3xl font-fredoka font-bold text-secondary">₹{totalRevenue.toLocaleString()}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {stats?.paid_users || 0} paid users
            </p>
          </div>

          <div className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-orange-100/50 bg-white p-6" data-testid="engagements-card">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-accent/10 rounded-full flex items-center justify-center">
                <Calendar className="w-6 h-6 text-accent" />
              </div>
            </div>
            <h3 className="font-nunito font-bold text-sm mb-1 text-muted-foreground">Engagements</h3>
            <p className="text-3xl font-fredoka font-bold text-accent">{stats?.total_engagements || 0}</p>
            <p className="text-xs text-muted-foreground mt-1">
              Platform activity
            </p>
          </div>

          <div className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-orange-100/50 bg-white p-6" data-testid="reviews-card">
            <div className="flex items-center justify-between mb-4">
              <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-primary" />
              </div>
            </div>
            <h3 className="font-nunito font-bold text-sm mb-1 text-muted-foreground">Reviews</h3>
            <p className="text-3xl font-fredoka font-bold text-primary">{stats?.total_ratings || 0}</p>
            <p className="text-xs text-muted-foreground mt-1">
              User feedback
            </p>
          </div>
        </div>

        {/* User Management Section */}
        <div className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-orange-100/50 bg-white p-6">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-fredoka font-bold" data-testid="users-heading">User Management</h2>
            <Badge variant="secondary" className="text-sm">{filteredUsers.length} users</Badge>
          </div>

          {/* Filters */}
          <div className="grid md:grid-cols-3 gap-4 mb-6">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search by name or email..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 rounded-xl border-2 border-gray-100 focus:border-orange-300 focus:ring-4 focus:ring-orange-100 transition-all h-12"
                data-testid="admin-search-input"
              />
            </div>
            <Select value={roleFilter} onValueChange={setRoleFilter}>
              <SelectTrigger className="rounded-xl border-2 border-gray-100 h-12" data-testid="role-filter">
                <SelectValue placeholder="Filter by role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="pet_owner">Pet Owners</SelectItem>
                <SelectItem value="pet_caregiver">Pet Caregivers</SelectItem>
              </SelectContent>
            </Select>
            <Select value={planFilter} onValueChange={setPlanFilter}>
              <SelectTrigger className="rounded-xl border-2 border-gray-100 h-12" data-testid="plan-filter">
                <SelectValue placeholder="Filter by plan" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Plans</SelectItem>
                <SelectItem value="free">Free</SelectItem>
                <SelectItem value="paid">Paid</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Users Table */}
          <div className="overflow-x-auto">
            <table className="w-full" data-testid="users-table">
              <thead>
                <tr className="border-b-2 border-gray-100">
                  <th className="text-left py-3 px-4 font-nunito font-bold text-sm">User</th>
                  <th className="text-left py-3 px-4 font-nunito font-bold text-sm">Role</th>
                  <th className="text-left py-3 px-4 font-nunito font-bold text-sm">Plan</th>
                  <th className="text-left py-3 px-4 font-nunito font-bold text-sm">Engagements</th>
                  <th className="text-left py-3 px-4 font-nunito font-bold text-sm">Status</th>
                  <th className="text-left py-3 px-4 font-nunito font-bold text-sm">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors" data-testid={`user-row-${user.id}`}>
                    <td className="py-3 px-4">
                      <div>
                        <p className="font-nunito font-semibold">{user.full_name}</p>
                        <p className="text-xs text-muted-foreground">{user.email}</p>
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant={user.role === 'pet_owner' ? 'default' : 'secondary'} className="capitalize">
                        {user.role === 'pet_owner' ? 'Owner' : 'Caregiver'}
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      <Badge variant={user.plan === 'paid' ? 'default' : 'outline'} className="capitalize">
                        {user.plan}
                      </Badge>
                    </td>
                    <td className="py-3 px-4">
                      <span className="font-semibold">{user.engagement_count || 0}</span>
                    </td>
                    <td className="py-3 px-4">
                      {user.suspended ? (
                        <Badge variant="destructive">Suspended</Badge>
                      ) : (
                        <Badge variant="outline" className="bg-green-50 text-green-700 border-green-200">Active</Badge>
                      )}
                    </td>
                    <td className="py-3 px-4">
                      <div className="flex gap-2">
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleViewUser(user)}
                          className="rounded-full"
                          data-testid={`view-user-${user.id}`}
                        >
                          <Eye className="w-4 h-4" />
                        </Button>
                        <Button
                          size="sm"
                          variant={user.suspended ? 'default' : 'ghost'}
                          onClick={() => handleSuspendUser(user.id, user.suspended)}
                          className="rounded-full"
                          data-testid={`suspend-user-${user.id}`}
                        >
                          {user.suspended ? <CheckCircle className="w-4 h-4" /> : <Ban className="w-4 h-4" />}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredUsers.length === 0 && (
              <div className="text-center py-8">
                <p className="text-muted-foreground">No users found</p>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* User Details Modal */}
      {showUserModal && selectedUser && (
        <Dialog open={showUserModal} onOpenChange={setShowUserModal}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-2xl font-fredoka font-bold">User Details</DialogTitle>
            </DialogHeader>
            <div className="space-y-4 mt-4">
              <div className="grid md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Full Name</p>
                  <p className="font-nunito font-semibold">{selectedUser.full_name}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Email</p>
                  <p className="font-quicksand">{selectedUser.email}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Phone</p>
                  <p className="font-quicksand">{selectedUser.phone}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Location</p>
                  <p className="font-quicksand">{selectedUser.location}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Role</p>
                  <Badge variant="secondary" className="capitalize">{selectedUser.role}</Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Plan</p>
                  <Badge variant="default" className="capitalize">{selectedUser.plan}</Badge>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Engagement Count</p>
                  <p className="font-semibold">{selectedUser.engagement_count || 0}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-1">Joined</p>
                  <p className="font-quicksand text-sm">{new Date(selectedUser.created_at).toLocaleDateString()}</p>
                </div>
              </div>

              {selectedUser.role === 'pet_owner' && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Pet Information</p>
                  <div className="p-3 bg-primary/5 rounded-xl">
                    <p className="font-quicksand"><strong>Pet Types:</strong> {selectedUser.pet_types?.join(', ')}</p>
                    <p className="font-quicksand"><strong>Number of Pets:</strong> {selectedUser.number_of_pets}</p>
                    <p className="font-quicksand"><strong>Preferred Services:</strong> {selectedUser.preferred_services?.join(', ')}</p>
                  </div>
                </div>
              )}

              {selectedUser.role === 'pet_caregiver' && (
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Caregiver Information</p>
                  <div className="p-3 bg-secondary/5 rounded-xl space-y-2">
                    <p className="font-quicksand"><strong>Experience:</strong> {selectedUser.experience_years} years</p>
                    <p className="font-quicksand"><strong>Rating:</strong> {selectedUser.rating || 0} / 5 ({selectedUser.total_reviews || 0} reviews)</p>
                    <p className="font-quicksand"><strong>Service Radius:</strong> {selectedUser.service_radius}</p>
                    <p className="font-quicksand"><strong>Services:</strong> {selectedUser.services_offered?.join(', ')}</p>
                    <p className="font-quicksand"><strong>Availability:</strong> {selectedUser.availability_days?.join(', ')}</p>
                    {selectedUser.certifications && (
                      <p className="font-quicksand"><strong>Certifications:</strong> {selectedUser.certifications}</p>
                    )}
                  </div>
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}