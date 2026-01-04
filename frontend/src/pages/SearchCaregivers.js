import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Search, Star, MapPin, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'sonner';
import axios from 'axios';

const API = `${process.env.REACT_APP_BACKEND_URL}/api`;

const SERVICES = [
  'Dog Walking',
  'Pet Sitting (Day)',
  'Pet Sitting (Overnight)',
  'Feeding & Watering',
  'Bathing & Grooming',
  'Basic Training',
  'Medication Administration',
  'Vet Visit Assistance',
  'Playtime & Exercise',
  'Pet Boarding',
];

export default function SearchCaregivers() {
  const { user } = useAuth();
  const [caregivers, setCaregivers] = useState([]);
  const [filteredCaregivers, setFilteredCaregivers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [serviceFilter, setServiceFilter] = useState('all');
  const navigate = useNavigate();

  useEffect(() => {
    fetchCaregivers();
  }, []);

  useEffect(() => {
    filterCaregivers();
  }, [caregivers, searchQuery, serviceFilter]);

  const fetchCaregivers = async () => {
    try {
      const response = await axios.get(`${API}/pet-caregivers`);
      setCaregivers(response.data);
      setFilteredCaregivers(response.data);
    } catch (error) {
      toast.error('Failed to load caregivers');
    } finally {
      setLoading(false);
    }
  };

  const filterCaregivers = () => {
    let filtered = [...caregivers];

    if (searchQuery) {
      filtered = filtered.filter(c => 
        c.full_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        c.location.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (serviceFilter !== 'all') {
      filtered = filtered.filter(c => c.services_offered?.includes(serviceFilter));
    }

    setFilteredCaregivers(filtered);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFFDF9] via-[#FFF5F0] to-[#F0F4F8]">
      {/* Header */}
      <header className="sticky top-0 z-50 backdrop-blur-md bg-white/70 border-b border-orange-100/50">
        <div className="container mx-auto px-6 py-4 flex items-center justify-between">
          <Link to="/dashboard/owner" className="flex items-center gap-2">
            <div className="w-10 h-10 bg-gradient-to-br from-primary to-secondary rounded-full flex items-center justify-center">
              <Heart className="w-6 h-6 text-white" fill="white" />
            </div>
            <span className="text-2xl font-fredoka font-bold text-foreground">PetConnect</span>
          </Link>
          <Button variant="ghost" onClick={() => navigate('/dashboard/owner')} className="rounded-full" data-testid="back-btn">
            <ArrowLeft className="w-5 h-5 mr-2" />
            Back
          </Button>
        </div>
      </header>

      <div className="container mx-auto px-6 py-8">
        <div className="mb-8">
          <h1 className="text-3xl sm:text-4xl font-fredoka font-bold mb-2" data-testid="search-heading">
            Find Pet Caregivers
          </h1>
          <p className="text-muted-foreground font-quicksand">Discover trusted caregivers in your area</p>
        </div>

        {/* Filters */}
        <div className="mb-8 rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-orange-100/50 bg-white p-6">
          <div className="grid md:grid-cols-2 gap-4">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground" />
              <Input
                placeholder="Search by name or location..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 rounded-xl border-2 border-gray-100 focus:border-orange-300 focus:ring-4 focus:ring-orange-100 transition-all h-12"
                data-testid="search-input"
              />
            </div>
            <Select value={serviceFilter} onValueChange={setServiceFilter}>
              <SelectTrigger className="rounded-xl border-2 border-gray-100 h-12" data-testid="service-filter">
                <SelectValue placeholder="Filter by service" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Services</SelectItem>
                {SERVICES.map(service => (
                  <SelectItem key={service} value={service}>{service}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        </div>

        {/* Results */}
        {loading ? (
          <p className="text-center text-muted-foreground">Loading caregivers...</p>
        ) : filteredCaregivers.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-muted-foreground mb-4">No caregivers found matching your criteria</p>
            <Button onClick={() => { setSearchQuery(''); setServiceFilter('all'); }} className="rounded-full" data-testid="clear-filters-btn">
              Clear Filters
            </Button>
          </div>
        ) : (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {filteredCaregivers.map((caregiver) => (
              <Link key={caregiver.id} to={`/caregiver/${caregiver.id}`}>
                <div className="rounded-2xl shadow-[0_8px_30px_rgb(0,0,0,0.04)] border border-orange-100/50 bg-white p-6 hover:shadow-lg transition-all hover:scale-105 cursor-pointer" data-testid={`caregiver-card-${caregiver.id}`}>
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-nunito font-bold text-xl mb-1">{caregiver.full_name}</h3>
                      <div className="flex items-center gap-1 text-sm text-muted-foreground mb-2">
                        <MapPin className="w-4 h-4" />
                        {caregiver.location}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 bg-accent/10 px-2 py-1 rounded-full">
                      <Star className="w-4 h-4 text-accent" fill="currentColor" />
                      <span className="text-sm font-bold">{caregiver.rating || 0}</span>
                    </div>
                  </div>

                  <div className="mb-4">
                    <p className="text-sm text-muted-foreground mb-2">
                      {caregiver.experience_years} {caregiver.experience_years === 1 ? 'year' : 'years'} experience
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Service radius: {caregiver.service_radius}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 mb-4">
                    {caregiver.services_offered?.slice(0, 3).map((service) => (
                      <span key={service} className="px-2 py-1 bg-secondary/10 text-secondary rounded-full text-xs font-semibold">
                        {service}
                      </span>
                    ))}
                    {caregiver.services_offered?.length > 3 && (
                      <span className="px-2 py-1 bg-muted text-muted-foreground rounded-full text-xs font-semibold">
                        +{caregiver.services_offered.length - 3} more
                      </span>
                    )}
                  </div>

                  <Button className="w-full rounded-full" data-testid={`view-profile-btn-${caregiver.id}`}>
                    View Profile
                  </Button>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}