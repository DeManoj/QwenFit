import React, { useState, useEffect, useRef } from "react";
import {
  MapPin, Search, Heart, Trophy,
  Users, BarChart2, Star, Shield,
  Clock, Dumbbell, Target,
  CheckCircle, Plus, Calendar,
  User, Settings, LogOut, Sun, Moon, Type
} from "lucide-react";
import { gymAPI, workoutAPI, challengeAPI, userAPI } from "./utils/api";
import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";

// Fix for default marker icons in Leaflet
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const App = () => {
  const [activeTab, setActiveTab] = useState('map');
  const [selectedGym, setSelectedGym] = useState(null);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [theme, setTheme] = useState('light'); // 'light' or 'dark'
  const [mapCenter, setMapCenter] = useState({ lat: 40.7128, lng: -74.0060 }); // Default to New York City
  const [mapZoom, setMapZoom] = useState(13);
  const [textSize, setTextSize] = useState('medium'); // 'small', 'medium', 'large'
  const [locationSearch, setLocationSearch] = useState(''); // For zip code or address search
  const [suggestions, setSuggestions] = useState([]); // For address suggestions
  const [loadingSuggestions, setLoadingSuggestions] = useState(false); // For showing loading state
  const locationSearchRef = useRef(null); // Ref for location search input
  const [showLocationModal, setShowLocationModal] = useState(false); // For location modal
  const [currentUser, setCurrentUser] = useState({
    name: "Alex Johnson",
    avatar: "https://placehold.co/100x100",
    tier: "premium",
    streak: 12,
    level: 8,
    experience: 2450
  });

  // Apply theme to document element
  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    document.body.className = `text-size-${textSize}`;
  }, [theme, textSize]);
  // Fetch user's location and nearby gyms on component mount
  useEffect(() => {
    const fetchUserLocationAndGyms = async () => {
      try {
        // Try to get user's current location
        if (navigator.geolocation) {
          navigator.geolocation.getCurrentPosition(
            async (position) => {
              const { latitude, longitude } = position.coords;
              setMapCenter({ lat: latitude, lng: longitude });

              // Fetch nearby gyms using user's location
              const nearbyGyms = await fetchNearbyGyms(latitude, longitude);
              setGyms(nearbyGyms);
            },
            async (error) => {
              console.error('Error getting user location:', error);
              // Fallback to default location and static data
              const nearbyGyms = await fetchNearbyGyms(mapCenter.lat, mapCenter.lng);
              setGyms(nearbyGyms);
            }
          );
        } else {
          // Geolocation not supported, use default location
          console.warn('Geolocation is not supported by this browser.');
          const nearbyGyms = await fetchNearbyGyms(mapCenter.lat, mapCenter.lng);
          setGyms(nearbyGyms);
        }
      } catch (error) {
        console.error('Error fetching user location and gyms:', error);
        // Use static data as final fallback
        setGyms([
          {
            id: 1,
            name: "FitZone Premium",
            distance: "0.3 miles",
            rating: 4.8,
            members: "2.4K",
            tier: "premium",
            image: "https://placehold.co/400x250/4f46e5/ffffff?text=FitZone+Premium",
            address: "123 Fitness Ave, Downtown",
            facilities: ["24/7 Access", "Personal Training", "Pool", "Sauna"],
            price: "$89/month",
            coordinates: [-74.0060, 40.7128] // Near New York City
          },
          {
            id: 2,
            name: "Iron Gym",
            distance: "0.8 miles",
            rating: 4.5,
            members: "1.8K",
            tier: "premium",
            image: "https://placehold.co/400x250/059669/ffffff?text=Iron+Gym",
            address: "456 Strength St, Midtown",
            facilities: ["Olympic Lifting", "CrossFit", "Classes", "Locker Rooms"],
            price: "$79/month",
            coordinates: [-74.0100, 40.7500] // Midtown Manhattan
          },
          {
            id: 3,
            name: "Active Life",
            distance: "1.2 miles",
            rating: 4.3,
            members: "3.2K",
            tier: "standard",
            image: "https://placehold.co/400x250/dc2626/ffffff?text=Active+Life",
            address: "789 Wellness Blvd, Uptown",
            facilities: ["Cardio", "Group Classes", "Yoga", "Juice Bar"],
            price: "$59/month",
            coordinates: [-73.9800, 40.7800] // Upper Manhattan
          },
          {
            id: 4,
            name: "Core Fitness",
            distance: "1.8 miles",
            rating: 4.1,
            members: "1.5K",
            tier: "standard",
            image: "https://placehold.co/400x250/7c3aed/ffffff?text=Core+Fitness",
            address: "321 Core Dr, Suburb",
            facilities: ["Cardio", "Free Weights", "Classes"],
            price: "$49/month",
            coordinates: [-73.9500, 40.7300] // Midtown East
          },
          {
            id: 5,
            name: "Budget Gym",
            distance: "2.3 miles",
            rating: 3.9,
            members: "890",
            tier: "basic",
            image: "https://placehold.co/400x250/ea580c/ffffff?text=Budget+Gym",
            address: "654 Economy Rd, Outskirts",
            facilities: ["Basic Equipment", "24/7 Access"],
            price: "$29/month",
            coordinates: [-74.0300, 40.7000] // Lower Manhattan
          }
        ]);
      }
    };

    fetchUserLocationAndGyms();
  }, []);
  const profileMenuRef = useRef(null);

  // Handle autocomplete suggestions
  useEffect(() => {
    if (locationSearch.trim().length > 2) {
      // Show loading state immediately
      setLoadingSuggestions(true);

      // Create a shorter delay before fetching suggestions to load them faster
      const delayTimer = setTimeout(() => {
        getAddressSuggestions(locationSearch).finally(() => {
          // Use requestAnimationFrame to defer non-critical UI updates
          requestAnimationFrame(() => {
            setLoadingSuggestions(false);
          });
        });
      }, 100); // Shorter delay for faster suggestions loading

      // Cleanup function
      return () => {
        clearTimeout(delayTimer);
      };
    } else {
      setSuggestions([]);
      setLoadingSuggestions(false);
    }
  }, [locationSearch]);

  // Removed focus management that could interfere with typing
  // Google's search bar doesn't auto-focus the input when suggestions change

  // Fetch user data when profile menu is opened
  useEffect(() => {
    const fetchUserData = async () => {
      if (showProfileMenu) {
        try {
          const response = await userAPI.getCurrentUser();
          setCurrentUser(response.data);
        } catch (error) {
          console.error('Error fetching user data:', error);
        }
      }
    };

    fetchUserData();
  }, [showProfileMenu]);

  // Close profile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileMenuRef.current && !profileMenuRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  // Toggle between light and dark theme
  const toggleTheme = () => {
    setTheme(theme === 'light' ? 'dark' : 'light');
  };

  // Change text size
  const changeTextSize = (size) => {
    setTextSize(size);
  };
  // Geocode address or zip code to coordinates using Radar API
  const geocodeLocation = async (query) => {
    try {
      const response = await fetch(`https://api.radar.io/v1/geocode/forward?query=${encodeURIComponent(query)}`, {
        headers: {
          'Authorization': 'prj_live_sk_fb434ce407df72acd5ae18f9165c8679c7fe7d62'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      if (data.addresses && data.addresses.length > 0) {
        const { latitude, longitude } = data.addresses[0];
        return { lat: latitude, lng: longitude };
      } else {
        throw new Error('No results found for the provided location');
      }
    } catch (error) {
      console.error('Error geocoding location:', error);
      throw error;
    }
  };

  // Get address suggestions using Radar API autocomplete
  let suggestionRequestController = null;

  const getAddressSuggestions = async (query) => {
    if (!query.trim()) {
      setSuggestions([]);
      return Promise.resolve();
    }

    // Cancel previous request if exists
    if (suggestionRequestController) {
      suggestionRequestController.abort();
    }

    // Create new AbortController for this request
    suggestionRequestController = new AbortController();
    const { signal } = suggestionRequestController;

    try {
      const response = await fetch(`https://api.radar.io/v1/search/autocomplete?query=${encodeURIComponent(query)}&layers=address,place,locality,street`, {
        headers: {
          'Authorization': 'prj_live_sk_fb434ce407df72acd5ae18f9165c8679c7fe7d62'
        },
        signal // Pass the signal to the fetch request
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      if (data.addresses) {
        const formattedSuggestions = data.addresses.map(address => ({
          address: address.addressLabel || `${address.street}, ${address.city}, ${address.state} ${address.postalCode}`,
          latitude: address.latitude,
          longitude: address.longitude
        }));
        setSuggestions(formattedSuggestions.slice(0, 5)); // Limit to 5 suggestions
      }
      return Promise.resolve();
    } catch (error) {
      // Ignore abort errors as they are expected when cancelling requests
      if (error.name !== 'AbortError') {
        console.error('Error fetching address suggestions:', error);
        setSuggestions([]);
      }
      return Promise.resolve();
    }
  };

  // Fetch nearby gyms using Radar API
  const fetchNearbyGyms = async (latitude, longitude) => {
    try {
      const response = await fetch(`https://api.radar.io/v1/search/places?near=${latitude},${longitude}&radius=10000&categories=gym&limit=15`, {
        headers: {
          'Authorization': 'prj_live_sk_fb434ce407df72acd5ae18f9165c8679c7fe7d62'
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const data = await response.json();
      return data.places.map((place, index) => ({
        id: place._id,
        name: place.name,
        distance: `${(place.distance / 1609.34).toFixed(1)} miles`, // Convert meters to miles
        rating: (Math.random() * 4 + 1).toFixed(1), // Generate random rating between 1-5
        members: `${Math.floor(Math.random() * 5000 + 1000)}K`, // Generate random member count
        tier: ['basic', 'standard', 'premium'][Math.floor(Math.random() * 3)], // Random tier
        image: `https://placehold.co/400x250/4f46e5/ffffff?text=${encodeURIComponent(place.name)}`,
        address: place.address.label,
        facilities: ['24/7 Access', 'Personal Training', 'Pool', 'Sauna', 'CrossFit', 'Yoga', 'Cardio', 'Free Weights', 'Classes', 'Locker Rooms'][Math.floor(Math.random() * 10)],
        price: `$${Math.floor(Math.random() * 60 + 30)}/month`, // Random price between $30-$90
        coordinates: place.location.coordinates
      }));
    } catch (error) {
      console.error('Error fetching nearby gyms:', error);
      // Return static data as fallback
      return [
        {
          id: 1,
          name: "FitZone Premium",
          distance: "0.3 miles",
          rating: 4.8,
          members: "2.4K",
          tier: "premium",
          image: "https://placehold.co/400x250/4f46e5/ffffff?text=FitZone+Premium",
          address: "123 Fitness Ave, Downtown",
          facilities: ["24/7 Access", "Personal Training", "Pool", "Sauna"],
          price: "$89/month",
          coordinates: [-74.0060, 40.7128] // Near New York City
        },
        {
          id: 2,
          name: "Iron Gym",
          distance: "0.8 miles",
          rating: 4.5,
          members: "1.8K",
          tier: "premium",
          image: "https://placehold.co/400x250/059669/ffffff?text=Iron+Gym",
          address: "456 Strength St, Midtown",
          facilities: ["Olympic Lifting", "CrossFit", "Classes", "Locker Rooms"],
          price: "$79/month",
          coordinates: [-74.0100, 40.7500] // Midtown Manhattan
        },
        {
          id: 3,
          name: "Active Life",
          distance: "1.2 miles",
          rating: 4.3,
          members: "3.2K",
          tier: "standard",
          image: "https://placehold.co/400x250/dc2626/ffffff?text=Active+Life",
          address: "789 Wellness Blvd, Uptown",
          facilities: ["Cardio", "Group Classes", "Yoga", "Juice Bar"],
          price: "$59/month",
          coordinates: [-73.9800, 40.7800] // Upper Manhattan
        },
        {
          id: 4,
          name: "Core Fitness",
          distance: "1.8 miles",
          rating: 4.1,
          members: "1.5K",
          tier: "standard",
          image: "https://placehold.co/400x250/7c3aed/ffffff?text=Core+Fitness",
          address: "321 Core Dr, Suburb",
          facilities: ["Cardio", "Free Weights", "Classes"],
          price: "$49/month",
          coordinates: [-73.9500, 40.7300] // Midtown East
        },
        {
          id: 5,
          name: "Budget Gym",
          distance: "2.3 miles",
          rating: 3.9,
          members: "890",
          tier: "basic",
          image: "https://placehold.co/400x250/ea580c/ffffff?text=Budget+Gym",
          address: "654 Economy Rd, Outskirts",
          facilities: ["Basic Equipment", "24/7 Access"],
          price: "$29/month",
          coordinates: [-74.0300, 40.7000] // Lower Manhattan
        }
      ];
    }
  };

  // Handle location search form submission
  const handleLocationSearch = async (e) => {
    e.preventDefault();
    if (!locationSearch.trim()) return;

    try {
      // Check if we have a selected suggestion
      const selectedSuggestion = suggestions.find(suggestion =>
        suggestion.address === locationSearch
      );

      let coords;
      if (selectedSuggestion) {
        // Use coordinates from the selected suggestion
        coords = { lat: selectedSuggestion.latitude, lng: selectedSuggestion.longitude };
      } else {
        // Geocode the provided location
        coords = await geocodeLocation(locationSearch);
      }

      setMapCenter(coords);
      setLocationSearch(''); // Clear the input after search
      setSuggestions([]); // Clear suggestions

      // Fetch nearby gyms for the new location
      const nearbyGyms = await fetchNearbyGyms(coords.lat, coords.lng);
      setGyms(nearbyGyms);
    } catch (error) {
      console.error('Error searching location:', error);
      alert('Could not find the specified location. Please try again with a different address or zip code.');
    }
  };

  // Location Modal Component
  const LocationModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-[1001] p-4">
      <div className="card rounded-2xl max-w-md w-full">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-primary">Update Location</h2>
            <button
              onClick={() => setShowLocationModal(false)}
              className="text-secondary hover:text-primary text-2xl"
            >
              ×
            </button>
          </div>

          <form onSubmit={handleLocationSearch} className="mb-4">
            <div className="relative mb-4">
              <input
                ref={locationSearchRef}
                type="text"
                value={locationSearch}
                onChange={(e) => {
                  // Update the value immediately without any delays
                  setLocationSearch(e.target.value);
                }}
                placeholder="Enter address, city, or zip"
                className="form-input w-full px-3 py-2 rounded-lg"
                // Ensure focus is never lost
                onBlur={() => {
                  // Immediately restore focus to the input
                  setTimeout(() => {
                    if (locationSearchRef.current) {
                      locationSearchRef.current.focus();
                    }
                  }, 0);
                }}
              />
              {(suggestions.length > 0 || loadingSuggestions) && (
                <div className="absolute z-10 w-full mt-1 bg-white border border-gray-200 rounded-lg shadow-lg max-h-40 overflow-y-auto">
                  {loadingSuggestions ? (
                    <div className="px-3 py-2 text-sm text-secondary">
                      Loading suggestions...
                    </div>
                  ) : (
                    suggestions.map((suggestion, index) => (
                      <div
                        key={index}
                        className="px-3 py-2 hover:bg-gray-100 cursor-pointer text-sm"
                        // Use onMouseDown to prevent focus loss on selection
                        onMouseDown={(e) => {
                          e.preventDefault();
                          // Set the value and clear suggestions
                          setLocationSearch(suggestion.address);
                          setSuggestions([]);
                          setLoadingSuggestions(false);
                          // Immediately restore focus to input
                          setTimeout(() => {
                            if (locationSearchRef.current) {
                              locationSearchRef.current.focus();
                            }
                          }, 0);
                        }}
                      >
                        {suggestion.address}
                      </div>
                    ))
                  )}
                </div>
              )}
            </div>
            <button
              type="submit"
              className="btn-primary px-4 py-2 rounded-lg w-full"
            >
              Search Location
            </button>
          </form>

          <div className="border-t border-color pt-4 mt-4">
            <h3 className="font-semibold text-primary mb-2">Select on Map</h3>
            <div className="h-64 rounded-lg overflow-hidden">
              <MapContainer
                center={[mapCenter.lat, mapCenter.lng]}
                zoom={mapZoom}
                style={{ height: '100%', width: '100%' }}
                className="rounded-lg"
              >
                <TileLayer
                  attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                />
                <Marker position={[mapCenter.lat, mapCenter.lng]}>
                  <Popup>
                    Selected Location
                  </Popup>
                </Marker>
              </MapContainer>
            </div>
            <button
              onClick={async () => {
                // Use current map center as the location
                try {
                  const nearbyGyms = await fetchNearbyGyms(mapCenter.lat, mapCenter.lng);
                  setGyms(nearbyGyms);
                  setShowLocationModal(false);
                  setLocationSearch('');
                  setSuggestions([]);
                } catch (error) {
                  console.error('Error updating location from map:', error);
                  alert('Could not update location from map. Please try again.');
                }
              }}
              className="btn-primary px-4 py-2 rounded-lg w-full mt-3"
            >
              Use Current Map View
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  const [challenges, setChallenges] = useState([]);
  const [exercises, setExercises] = useState([]);
  const [showCreateChallengeModal, setShowCreateChallengeModal] = useState(false);
  const [newChallenge, setNewChallenge] = useState({
    title: '',
    description: '',
    duration: '',
    difficulty: 'beginner'
  });

  // Fetch challenges and exercises on component mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch challenges
        const challengesResponse = await challengeAPI.getAllChallenges();
        setChallenges(challengesResponse.data);

        // Fetch exercises
        const exercisesResponse = await workoutAPI.getWorkouts();
        setExercises(exercisesResponse.data.map(ex => ({
          ...ex,
          completed: ex.completed || false
        })));
      } catch (error) {
        console.error('Error fetching data:', error);
        // Use static data as fallback
        setChallenges([
          {
            id: 1,
            title: "30-Day Plank Challenge",
            participants: 247,
            progress: 65,
            duration: "30 days",
            difficulty: "intermediate",
            image: "https://placehold.co/300x200/4f46e5/ffffff?text=Plank+Challenge"
          },
          {
            id: 2,
            title: "10K Steps Daily",
            participants: 1563,
            progress: 82,
            duration: "Ongoing",
            difficulty: "beginner",
            image: "https://placehold.co/300x200/059669/ffffff?text=Step+Challenge"
          },
          {
            id: 3,
            title: "Weight Loss Journey",
            participants: 892,
            progress: 43,
            duration: "90 days",
            difficulty: "advanced",
            image: "https://placehold.co/300x200/dc2626/ffffff?text=Weight+Loss"
          }
        ]);

        setExercises([
          { id: 1, name: "Bench Press", category: "Chest", difficulty: "intermediate", sets: 4, reps: 12, completed: true },
          { id: 2, name: "Squats", category: "Legs", difficulty: "advanced", sets: 5, reps: 10, completed: false },
          { id: 3, name: "Deadlift", category: "Back", difficulty: "advanced", sets: 4, reps: 8, completed: false },
          { id: 4, name: "Pull Ups", category: "Back", difficulty: "intermediate", sets: 3, reps: 15, completed: true },
          { id: 5, name: "Shoulder Press", category: "Shoulders", difficulty: "beginner", sets: 3, reps: 12, completed: false },
          { id: 6, name: "Bicep Curls", category: "Arms", difficulty: "beginner", sets: 4, reps: 15, completed: true }
        ]);
      }
    };

    fetchData();
  }, []);
  const [gyms, setGyms] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);

  const tierColors = {
    basic: "bg-gray-600",
    standard: "bg-blue-600",
    premium: "bg-purple-600"
  };

  const tierBadges = {
    basic: "🥉 Bronze",
    standard: "🥈 Silver",
    premium: "🏆 Gold"
  };

  const filteredGyms = gyms.filter(gym =>
    gym.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    gym.address.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const completedExercises = exercises.filter(ex => ex.completed).length;
  const totalExercises = exercises.length;
  const completionRate = Math.round((completedExercises / totalExercises) * 100);

  const handleExerciseComplete = async (exerciseId) => {
    try {
      // Update exercise completion status on backend
      await workoutAPI.toggleWorkoutComplete(exerciseId);

      // Update local state
      setExercises(exercises.map(ex =>
        ex.id === exerciseId ? { ...ex, completed: !ex.completed } : ex
      ));
    } catch (error) {
      console.error('Error updating exercise completion:', error);
      // Revert local state change if backend update fails
      setExercises(exercises.map(ex =>
        ex.id === exerciseId ? { ...ex, completed: !ex.completed } : ex
      ));
    }
  };

  const handleJoinChallenge = async (challengeId) => {
    try {
      // Update challenge on backend
      const response = await challengeAPI.joinChallenge(challengeId);

      // Update local state with updated challenge data
      setChallenges(challenges.map(ch =>
        ch.id === challengeId ? response.data : ch
      ));
    } catch (error) {
      console.error('Error joining challenge:', error);
      // Fallback to local state update if backend update fails
      setChallenges(challenges.map(ch =>
        ch.id === challengeId
          ? { ...ch, participants: ch.participants + 1, progress: ch.progress + 5 }
          : ch
      ));
    }
  };

  // Handle create challenge form input changes
  const handleCreateChallengeChange = (e) => {
    const { name, value } = e.target;
    setNewChallenge(prev => ({
      ...prev,
      [name]: value
    }));
  };

  // Handle create challenge form submission
  const handleCreateChallengeSubmit = async (e) => {
    e.preventDefault();

    // Form validation
    if (!newChallenge.title.trim()) {
      alert('Please enter a challenge title');
      return;
    }

    if (!newChallenge.description.trim()) {
      alert('Please enter a challenge description');
      return;
    }

    if (!newChallenge.duration.trim()) {
      alert('Please enter a challenge duration');
      return;
    }

    try {
      // Create challenge on backend
      const response = await challengeAPI.createChallenge(newChallenge);

      // Update local state with new challenge
      setChallenges(prev => [...prev, response.data]);

      // Reset form and close modal
      setNewChallenge({
        title: '',
        description: '',
        duration: '',
        difficulty: 'beginner'
      });
      setShowCreateChallengeModal(false);
    } catch (error) {
      console.error('Error creating challenge:', error);
      alert('Error creating challenge: ' + (error.message || 'Something went wrong'));
    }
  };

  // Create Challenge Modal Component
  const CreateChallengeModal = () => (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="card rounded-2xl max-w-md w-full">
        <div className="p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-2xl font-bold text-primary">Create New Challenge</h2>
            <button
              onClick={() => setShowCreateChallengeModal(false)}
              className="text-secondary hover:text-primary text-2xl"
            >
              ×
            </button>
          </div>

          <form onSubmit={handleCreateChallengeSubmit}>
            <div className="mb-4">
              <label className="block text-sm font-medium text-primary mb-1">
                Challenge Title
              </label>
              <input
                type="text"
                name="title"
                value={newChallenge.title}
                onChange={handleCreateChallengeChange}
                className="form-input w-full px-3 py-2 rounded-lg"
                placeholder="Enter challenge title"
                required
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-primary mb-1">
                Description
              </label>
              <textarea
                name="description"
                value={newChallenge.description}
                onChange={handleCreateChallengeChange}
                className="form-input w-full px-3 py-2 rounded-lg"
                placeholder="Enter challenge description"
                rows="3"
                required
              />
            </div>

            <div className="mb-4">
              <label className="block text-sm font-medium text-primary mb-1">
                Duration
              </label>
              <input
                type="text"
                name="duration"
                value={newChallenge.duration}
                onChange={handleCreateChallengeChange}
                className="form-input w-full px-3 py-2 rounded-lg"
                placeholder="e.g., 30 days, Ongoing, etc."
                required
              />
            </div>

            <div className="mb-6">
              <label className="block text-sm font-medium text-primary mb-1">
                Difficulty
              </label>
              <select
                name="difficulty"
                value={newChallenge.difficulty}
                onChange={handleCreateChallengeChange}
                className="form-input w-full px-3 py-2 rounded-lg"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>

            <div className="flex justify-end space-x-3">
              <button
                type="button"
                onClick={() => setShowCreateChallengeModal(false)}
                className="px-4 py-2 rounded-lg text-sm font-medium transition-colors btn-secondary"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-lg text-sm font-medium transition-colors btn-primary text-white"
              >
                Create Challenge
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );

  const SubscriptionModal = () => {
    const tiers = [
      {
        name: "Basic",
        price: "$29",
        period: "/month",
        features: [
          "Access to Basic Gyms",
          "Basic Exercise Library",
          "Progress Tracking",
          "1 Challenge per Month"
        ],
        color: "border-gray-400 bg-secondary"
      },
      {
        name: "Standard",
        price: "$59",
        period: "/month",
        features: [
          "Access to Standard & Basic Gyms",
          "Complete Exercise Library",
          "Advanced Progress Tracking",
          "Unlimited Challenges",
          "Group Classes Access"
        ],
        color: "border-blue-400 bg-secondary"
      },
      {
        name: "Premium",
        price: "$89",
        period: "/month",
        features: [
          "Access to All Gyms (Premium, Standard, Basic)",
          "Premium Exercise Library",
          "AI Personal Trainer",
          "Unlimited Challenges & Competitions",
          "Group Classes & Workshops",
          "Nutrition Planning",
          "24/7 Support"
        ],
        color: "border-purple-400 bg-secondary"
      }
    ];

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="card rounded-2xl max-w-4xl w-full max-h-screen overflow-y-auto">
          <div className="p-8">
            <div className="flex justify-between items-center mb-8">
              <h2 className="text-3xl font-bold text-primary">Choose Your FitFlex Tier</h2>
              <button
                onClick={() => setShowSubscriptionModal(false)}
                className="text-secondary hover:text-primary text-2xl"
              >
                ×
              </button>
            </div>

            <div className="grid md:grid-cols-3 gap-6">
              {tiers.map((tier, index) => (
                <div
                  key={tier.name}
                  className={`border-2 rounded-xl p-6 transition-all duration-300 hover:scale-105 hover:shadow-primary ${tier.color
                    } ${currentUser.tier === tier.name.toLowerCase() ? 'ring-2 ring-primary' : ''} `}
                >
                  <div className="text-center mb-6">
                    <h3 className="text-2xl font-bold text-primary mb-2">{tier.name}</h3>
                    <div className="text-4xl font-bold text-primary mb-1">
                      {tier.price}
                      <span className="text-lg font-normal text-secondary">{tier.period}</span>
                    </div>
                  </div>

                  <ul className="space-y-3 mb-8">
                    {tier.features.map((feature, i) => (
                      <li key={i} className="flex items-center text-primary">
                        <CheckCircle className="w-5 h-5 text-primary mr-2 flex-shrink-0" />
                        <span>{feature}</span>
                      </li>
                    ))}
                  </ul>

                  <button
                    onClick={async () => {
                      try {
                        // Update user tier on backend
                        await userAPI.updateUserTier(tier.name.toLowerCase());

                        // Update local state
                        setCurrentUser({ ...currentUser, tier: tier.name.toLowerCase() });
                        setShowSubscriptionModal(false);
                      } catch (error) {
                        console.error('Error updating tier:', error);
                        // Fallback to local state update if backend update fails
                        setCurrentUser({ ...currentUser, tier: tier.name.toLowerCase() });
                        setShowSubscriptionModal(false);
                      }
                    }}
                    disabled={currentUser.tier === tier.name.toLowerCase()}
                    className={`w-full py-3 px-6 rounded-lg font-semibold transition-all duration-200 ${currentUser.tier === tier.name.toLowerCase()
                      ? 'bg-secondary text-primary cursor-not-allowed'
                      : 'bg-gradient-to-r from-primary to-secondary text-white hover:from-primary hover:to-secondary transform hover:scale-105 hover:shadow-primary'
                      } `}
                  >
                    {currentUser.tier === tier.name.toLowerCase() ? 'Current Plan' : 'Upgrade Now'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-primary">
      {/* Header */}
      <header className="header">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <Dumbbell className="h-8 w-8 text-primary" />
              <span className="ml-2 text-xl font-bold text-primary">FitFlex</span>
            </div>

            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2 px-3 py-1 rounded-full bg-secondary">
                <Star className="h-4 w-4 text-primary" />
                <span className="text-sm font-medium text-primary">
                  {tierBadges[currentUser.tier]}
                </span>
              </div>
              <button
                onClick={() => setShowSubscriptionModal(true)}
                className="px-4 py-2 rounded-lg text-sm font-medium transition-colors btn-primary"
              >
                Upgrade
              </button>
              <div className="relative" ref={profileMenuRef}>
                <img
                  src={currentUser.avatar}
                  alt="User"
                  className="h-8 w-8 rounded-full cursor-pointer"
                  onClick={() => setShowProfileMenu(!showProfileMenu)}
                />
                {showProfileMenu && (
                  <div className="profile-menu absolute right-0 mt-2 w-64 rounded-lg py-2 z-50" style={{ zIndex: 1000 }}>
                    <div className="px-4 py-3 profile-menu-divider">
                      <p className="text-sm font-medium text-primary">{currentUser.name}</p>
                      <p className="text-sm text-secondary">{currentUser.tier} member</p>
                    </div>
                    <div className="px-4 py-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-secondary">Current Streak</span>
                        <span className="font-medium text-primary">{currentUser.streak} days</span>
                      </div>
                      <div className="flex justify-between text-sm mt-1">
                        <span className="text-secondary">Fitness Level</span>
                        <span className="font-medium text-primary">Level {currentUser.level}</span>
                      </div>
                      <div className="flex justify-between text-sm mt-1">
                        <span className="text-secondary">Experience</span>
                        <span className="font-medium text-primary">{currentUser.experience} XP</span>
                      </div>
                    </div>

                    {/* Location Settings */}
                    <div className="profile-menu-divider py-2">
                      <div className="px-4 py-2">
                        <h3 className="text-sm font-medium text-primary mb-2">Location Settings</h3>
                        <button
                          onClick={() => {
                            setShowProfileMenu(false);
                            setShowLocationModal(true);
                          }}
                          className="btn-primary px-3 py-2 rounded-lg text-sm w-full"
                        >
                          Update Location
                        </button>
                      </div>
                    </div>

                    {/* Theme and Accessibility Options */}
                    <div className="profile-menu-divider py-2">
                      <div className="px-4 py-2">
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-primary">Theme</span>
                          <button
                            onClick={toggleTheme}
                            className="flex items-center text-sm text-primary hover:text-secondary"
                          >
                            {theme === 'light' ? (
                              <>
                                <Sun className="h-4 w-4 mr-1" />
                                Light
                              </>
                            ) : (
                              <>
                                <Moon className="h-4 w-4 mr-1" />
                                Dark
                              </>
                            )}
                          </button>
                        </div>

                        <div className="mt-3">
                          <span className="text-sm font-medium text-primary block mb-2">Text Size</span>
                          <div className="flex space-x-2">
                            {['small', 'medium', 'large'].map((size) => (
                              <button
                                key={size}
                                onClick={() => changeTextSize(size)}
                                className={`flex-1 text-xs py-1 rounded ${textSize === size
                                  ? 'bg-primary text-white'
                                  : 'btn-secondary'
                                  }`}
                              >
                                {size.charAt(0).toUpperCase() + size.slice(1)}
                              </button>
                            ))}
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="py-1">
                      <button
                        onClick={() => {
                          setShowProfileMenu(false);
                          // Remove token from localStorage
                          localStorage.removeItem('token');
                          // Redirect to login page or update UI to show logged out state
                          alert('Logged out successfully!');
                          // In a real app, you would redirect to login page
                          // window.location.href = '/login';
                        }}
                        className="w-full text-left px-4 py-2 text-sm text-primary hover:bg-secondary flex items-center"
                      >
                        <LogOut className="h-4 w-4 mr-2" />
                        Log out
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* User Stats */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="card p-6">
            <div className="flex items-center">
              <div className="p-3 bg-secondary rounded-lg">
                <Clock className="h-6 w-6 text-primary" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-secondary">Current Streak</p>
                <p className="text-2xl font-bold text-primary">{currentUser.streak} days</p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center">
              <div className="p-3 bg-secondary rounded-lg">
                <Trophy className="h-6 w-6 text-primary" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-secondary">Fitness Level</p>
                <p className="text-2xl font-bold text-primary">Level {currentUser.level}</p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center">
              <div className="p-3 bg-secondary rounded-lg">
                <BarChart2 className="h-6 w-6 text-primary" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-secondary">Completion Rate</p>
                <p className="text-2xl font-bold text-primary">{completionRate}%</p>
              </div>
            </div>
          </div>

          <div className="card p-6">
            <div className="flex items-center">
              <div className="p-3 bg-secondary rounded-lg">
                <Users className="h-6 w-6 text-primary" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-secondary">Active Challenges</p>
                <p className="text-2xl font-bold text-primary">{challenges.filter(c => c.progress > 0).length}</p>
              </div>
            </div>
          </div>
        </div>

        {/* Navigation Tabs */}
        <div className="flex space-x-1 bg-secondary p-1 rounded-lg mb-8 w-fit">
          {[
            { id: 'map', label: 'Nearby Gyms', icon: MapPin },
            { id: 'exercises', label: 'My Exercises', icon: Dumbbell },
            { id: 'challenges', label: 'Challenges', icon: Trophy },
            { id: 'progress', label: 'Progress', icon: Target }
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center space-x-2 px-6 py-3 rounded-md font-medium transition-all duration-200 ${activeTab === tab.id
                ? 'bg-primary text-primary shadow-primary'
                : 'text-secondary hover:text-primary'
                } `}
            >
              <tab.icon className="h-5 w-5" />
              <span>{tab.label}</span>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        {activeTab === 'map' && (
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Search and Filter */}
            <div className="lg:col-span-1">
              <div className="card p-6 mb-6">
                <div className="relative mb-4">
                  <Search className="absolute left-3 top-1/2 h-5 w-5 text-secondary transform -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search gyms..."
                    value={searchTerm}
                    onChange={async (e) => {
                      setSearchTerm(e.target.value);
                      // In a real app, this would call gymAPI.searchGyms() to filter results on the backend
                      // For now, we'll just filter locally
                    }}
                    className="form-input w-full pl-10 pr-4 py-3 rounded-lg"
                  />
                </div>

                <div className="space-y-4">
                  <h3 className="font-semibold text-primary">Filter by Tier</h3>
                  <div className="space-y-2">
                    {['premium', 'standard', 'basic'].map(tier => (
                      <label key={tier} className="flex items-center">
                        <input
                          type="checkbox"
                          defaultChecked
                          className="h-4 w-4 text-primary rounded focus:ring-primary"
                        />
                        <span className="ml-2 text-sm capitalize text-primary">{tier}</span>
                        <div className={`ml-2 h-3 w-3 rounded-full ${tierColors[tier]} `}></div>
                      </label>
                    ))}
                  </div>
                </div>
              </div>

              {/* Gym List */}
              <div className="space-y-4">
                {filteredGyms.map(gym => (
                  <div
                    key={gym.id}
                    onClick={() => setSelectedGym(gym)}
                    className={`card p-4 cursor-pointer transition-all duration-200 hover:shadow-primary ${selectedGym?.id === gym.id ? 'ring-2 ring-primary' : ''}`}
                  >
                    <div className="flex space-x-3">
                      <img
                        src={gym.image}
                        alt={gym.name}
                        className="h-20 w-20 rounded-lg object-cover"
                      />
                      <div className="flex-1 min-w-0">
                        <h3 className="text-lg font-semibold truncate text-primary">{gym.name}</h3>
                        <p className="text-sm text-secondary">{gym.address}</p>
                        <div className="flex items-center mt-1">
                          <span className="text-sm font-medium text-primary">{gym.rating}</span>
                          <span className="text-sm ml-1 text-secondary">• {gym.members} members</span>
                        </div>
                        <div className="flex items-center mt-2">
                          <span className={`inline-block h-2 w-2 rounded-full ${tierColors[gym.tier]} mr-2`}></span>
                          <span className="text-xs capitalize text-secondary">{gym.tier}</span>
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Map */}
            <div className="lg:col-span-2">
              <div className="card p-6 h-96">
                <MapContainer
                  center={[mapCenter.lat, mapCenter.lng]}
                  zoom={mapZoom}
                  style={{ height: '100%', width: '100%' }}
                  className="rounded-lg"
                  key={`${mapCenter.lat}-${mapCenter.lng}`} // Force re-render when location changes
                >
                  <TileLayer
                    attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
                    url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  />
                  {gyms.map(gym => (
                    gym.coordinates && (
                      <Marker
                        key={gym.id}
                        position={[gym.coordinates[1], gym.coordinates[0]]}
                      >
                        <Popup>
                          <div className="font-semibold">{gym.name}</div>
                          <div className="text-sm">{gym.address}</div>
                          <div className="text-sm">Rating: {gym.rating} • {gym.members} members</div>
                          <div className="text-sm">Distance: {gym.distance}</div>
                        </Popup>
                      </Marker>
                    )
                  ))}
                </MapContainer>
              </div>

              {selectedGym && (
                <div className="card p-6 mt-6">
                  <h3 className="text-xl font-semibold mb-4 text-primary">{selectedGym.name}</h3>
                  <img
                    src={selectedGym.image}
                    alt={selectedGym.name}
                    className="w-full h-48 object-cover rounded-lg mb-4"
                  />
                  <div className="grid grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-sm text-secondary">Distance</p>
                      <p className="font-semibold text-primary">{selectedGym.distance}</p>
                    </div>
                    <div>
                      <p className="text-sm text-secondary">Rating</p>
                      <p className="font-semibold text-primary">{selectedGym.rating}/5.0</p>
                    </div>
                    <div>
                      <p className="text-sm text-secondary">Tier</p>
                      <div className="flex items-center">
                        <span className={`h-3 w-3 rounded-full ${tierColors[selectedGym.tier]} mr-2`}></span>
                        <span className="font-semibold capitalize text-primary">{selectedGym.tier}</span>
                      </div>
                    </div>
                    <div>
                      <p className="text-sm text-secondary">Price</p>
                      <p className="font-semibold text-primary">{selectedGym.price}</p>
                    </div>
                  </div>
                  <h4 className="font-semibold mb-2 text-primary">Facilities</h4>
                  <div className="flex flex-wrap gap-2 mb-4">
                    {selectedGym.facilities.map((facility, index) => (
                      <span
                        key={index}
                        className="bg-secondary text-primary px-3 py-1 rounded-full text-sm"
                      >
                        {facility}
                      </span>
                    ))}
                  </div>
                  <button className="w-full btn-primary py-3 rounded-lg transition-colors font-semibold">
                    View Details & Book Tour
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {activeTab === 'exercises' && (
          <div className="card rounded-xl shadow-primary">
            <div className="p-6 card-header">
              <div className="flex justify-between items-center">
                <h2 className="text-2xl font-bold text-primary">My Exercise Routine</h2>
                <button
                  className="btn-primary px-4 py-2 rounded-lg transition-colors flex items-center"
                  onClick={async () => {
                    // In a real app, this would open a modal to add a new exercise
                    // and then call workoutAPI.createWorkout() to save it to the backend
                    alert('Add exercise functionality would be implemented here');
                  }}
                >
                  <Plus className="h-4 w-4 mr-1" />
                  Add Exercise
                </button>
              </div>
            </div>

            <div className="p-6">
              <div className="grid gap-4">
                {exercises.map(exercise => (
                  <div
                    key={exercise.id}
                    className="flex items-center justify-between p-4 rounded-lg transition-colors bg-secondary border border-color hover:bg-primary"
                  >
                    <div className="flex items-center space-x-4">
                      <button
                        onClick={() => handleExerciseComplete(exercise.id)}
                        className={`h-6 w-6 rounded-full border-2 flex items-center justify-center transition-colors ${exercise.completed
                          ? 'bg-primary border-primary text-white'
                          : 'border-color hover:border-primary'
                          } `}
                      >
                        {exercise.completed && <CheckCircle className="h-4 w-4" />}
                      </button>
                      <div>
                        <h3 className="font-semibold text-primary">{exercise.name}</h3>
                        <p className="text-sm text-secondary">{exercise.category} • {exercise.sets}x{exercise.reps}</p>
                      </div>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${exercise.difficulty === 'beginner' ? 'bg-secondary text-primary' :
                      exercise.difficulty === 'intermediate' ? 'bg-secondary text-primary' :
                        'bg-secondary text-primary'
                      } `}>
                      {exercise.difficulty}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {activeTab === 'challenges' && (
          <div>
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-primary">Fitness Challenges</h2>
              <button
                className="btn-primary px-6 py-2 rounded-lg transition-colors flex items-center"
                onClick={() => setShowCreateChallengeModal(true)}
              >
                <Plus className="h-4 w-4 mr-1" />
                Create Challenge
              </button>
            </div>

            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {challenges.map(challenge => (
                <div key={challenge.id} className="card rounded-xl shadow-primary overflow-hidden">
                  <img
                    src={challenge.image}
                    alt={challenge.title}
                    className="w-full h-48 object-cover"
                  />
                  <div className="p-6">
                    <h3 className="text-xl font-semibold mb-2 text-primary">{challenge.title}</h3>
                    <div className="flex items-center mb-3">
                      <Users className="h-4 w-4 text-secondary mr-1" />
                      <span className="text-sm text-secondary">{challenge.participants} participants</span>
                    </div>
                    <div className="flex items-center mb-3">
                      <Clock className="h-4 w-4 text-secondary mr-1" />
                      <span className="text-sm text-secondary">{challenge.duration}</span>
                    </div>
                    <div className="mb-4">
                      <div className="flex justify-between text-sm mb-1">
                        <span className="text-secondary">Progress</span>
                        <span className="font-medium text-primary">{challenge.progress}%</span>
                      </div>
                      <div className="w-full rounded-full h-2 bg-secondary">
                        <div
                          className="bg-gradient-to-r from-primary to-secondary h-2 rounded-full transition-all duration-300"
                          style={{ width: `${challenge.progress}%` }}
                        ></div>
                      </div>
                    </div>
                    <button
                      onClick={() => handleJoinChallenge(challenge.id)}
                      className="w-full bg-gradient-to-r from-primary to-secondary text-white py-2 rounded-lg hover:from-primary hover:to-secondary transition-all duration-200 font-semibold"
                    >
                      Join Challenge
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {activeTab === 'progress' && (
          <div className="grid lg:grid-cols-2 gap-8">
            <div className="card rounded-xl p-6 shadow-primary">
              <h2 className="text-xl font-semibold text-primary mb-6">Weekly Progress</h2>
              <div className="h-64 flex items-center justify-center">
                <div className="text-center">
                  <BarChart2 className="h-16 w-16 text-secondary mx-auto mb-4" />
                  <p className="text-secondary">Progress chart will display here</p>
                </div>
              </div>
            </div>

            <div className="card rounded-xl p-6 shadow-primary">
              <h2 className="text-xl font-semibold text-primary mb-6">Achievements</h2>
              <div className="space-y-4">
                {[
                  { title: "Perfect Week", desc: "Completed all exercises for 7 consecutive days", icon: "🔥", color: "bg-secondary" },
                  { title: "Early Bird", desc: "Worked out before 7 AM for 5 days", icon: "🌅", color: "bg-secondary" },
                  { title: "Social Butterfly", desc: "Joined 3 challenges with friends", icon: "👥", color: "bg-secondary" },
                  { title: "Consistency King", desc: "30-day workout streak achieved", icon: "👑", color: "bg-secondary" }
                ].map((achievement, index) => (
                  <div key={index} className="flex items-center p-4 rounded-lg border border-color">
                    <div className={`h-12 w-12 ${achievement.color} rounded-full flex items-center justify-center text-xl mr-4`}>
                      {achievement.icon}
                    </div>
                    <div>
                      <h3 className="font-semibold text-primary">{achievement.title}</h3>
                      <p className="text-sm text-secondary">{achievement.desc}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Subscription Modal */}
      {showSubscriptionModal && <SubscriptionModal />}

      {/* Create Challenge Modal */}
      {showCreateChallengeModal && <CreateChallengeModal />}
      {/* Location Modal */}
      {showLocationModal && <LocationModal />}
    </div>
  );
};

export default App;

