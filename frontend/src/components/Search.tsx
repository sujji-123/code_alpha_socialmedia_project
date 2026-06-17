import { useState, useEffect, useRef } from "react";
import { api } from "../api/axios";
import { Link, useLocation } from "react-router-dom";
import { FiSearch, FiX } from "react-icons/fi";

interface Profile {
  _id: string;
  name: string;
  email: string;
  profilePicture?: {
    url: string;
    public_id: string;
  };
}

const Search = () => {
  const [query, setQuery] = useState("");
  const [users, setUsers] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  const location = useLocation();

  useEffect(() => {
    setQuery("");
    setUsers([]);
    setSearched(false);
    setLoading(false);
  }, [location.pathname]);

  const handleUserSearch = async (searchQuery: string) => {
    const trimmedQuery = searchQuery.trim();
    if (!trimmedQuery) {
      setUsers([]);
      setSearched(false);
      return;
    }

    try {
      setLoading(true);
      // Use the new search endpoint
      const res = await api.get(`/api/friendRequest/search-friends?name=${trimmedQuery}`);
      setUsers(res.data || []);
      setSearched(true);
    } catch (error) {
      console.error("Search error:", error);
      setUsers([]);
      setSearched(true);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setQuery(value);

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (value.trim() === "") {
      setUsers([]);
      setSearched(false);
      return;
    }

    searchTimeoutRef.current = setTimeout(() => {
      handleUserSearch(value);
    }, 400);
  };

  const handleClearSearch = () => {
    setQuery("");
    setLoading(false);
    setUsers([]);
    setSearched(false);
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }
  };

  return (
    <div className="relative w-full">
      <div className="bg-gray-100 rounded-full h-10 w-full px-3 flex items-center gap-2">
        <div className="flex-1">
          <input
            type="text"
            className="bg-transparent outline-none w-full text-sm placeholder-gray-500"
            placeholder="Search users..."
            value={query}
            onChange={handleInputChange}
            onKeyDown={(e) => e.key === "Enter" && handleUserSearch(query)}
          />
        </div>

        <div className="w-5 flex justify-center items-center">
          {query && (
            <button
              onClick={handleClearSearch}
              className="text-gray-500 hover:text-red-500"
              title="Clear"
            >
              <FiX size={16} />
            </button>
          )}
        </div>

        <div className="w-5 flex justify-center items-center">
          <button
            onClick={() => handleUserSearch(query)}
            className="text-gray-600 hover:text-indigo-600"
            title="Search"
          >
            <FiSearch size={16} />
          </button>
        </div>
      </div>

      {query.trim() !== "" && (
        <div className="absolute w-full mt-2 bg-white shadow-xl rounded-lg max-h-80 overflow-y-auto z-50 border border-gray-100">
          {loading ? (
            <div className="p-4 text-center text-sm text-gray-500">Searching...</div>
          ) : searched && users.length > 0 ? (
            <ul className="py-2">
              {users.map((user) => (
                <li key={user._id} className="hover:bg-gray-50 transition-colors">
                  <Link
                    to={`/profile/${user._id}`}
                    className="flex justify-between items-center px-4 py-3"
                    onClick={() => setQuery("")}
                  >
                    <div className="flex items-center gap-3">
                      <img 
                        src={user.profilePicture?.url || '/default-profile.png'} 
                        alt={user.name}
                        className="w-10 h-10 rounded-full object-cover border border-gray-200"
                      />
                      <div className="flex flex-col">
                        <h3 className="font-semibold text-sm text-gray-800">{user.name}</h3>
                        <p className="text-xs text-gray-500">{user.email}</p>
                      </div>
                    </div>
                    <span className="text-indigo-500 font-bold">➡</span>
                  </Link>
                </li>
              ))}
            </ul>
          ) : searched && users.length === 0 ? (
            <p className="p-4 text-center text-sm text-gray-500">No users found.</p>
          ) : null}
        </div>
      )}
    </div>
  );
};

export default Search;