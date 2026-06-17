import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { api } from '../api/axios';
import { FaThumbsUp, FaCommentDots } from 'react-icons/fa';

interface IProfilePicture {
  url: string;
  public_id: string;
}

interface IUserProfile {
  _id: string;
  name: string;
  email: string;
  bio?: string;
  profilePicture?: IProfilePicture;
  followers: string[];
  following: string[];
  createdAt: string;
}

interface IPost {
  _id: string;
  user: {
    _id: string;
    name: string;
    profilePicture?: IProfilePicture;
  };
  text: string;
  image?: string;
  likes: string[];
  comments: any[];
  isDeleted: boolean;
  createdAt: string;
}

const FriendProfile = () => {
  const { id } = useParams();
  const [user, setUser] = useState<IUserProfile | null>(null);
  const [posts, setPosts] = useState<IPost[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [requestSending, setRequestSending] = useState<boolean>(false);

  const currentUserId = localStorage.getItem("userId");

  useEffect(() => {
    if (!id) {
      setError("No user ID specified.");
      setLoading(false);
      return;
    }

    const fetchFriendProfile = async () => {
      setLoading(true);
      setError(null);
      try {
        // Fetch user profile
        const userRes = await api.get(`/api/friends/user/${id}`);
        setUser(userRes.data);

        // Fetch user's posts
        const postsRes = await api.get(`/api/post/user/${id}`);
        setPosts(postsRes.data);
      } catch (err) {
        console.error(err);
        setError('Failed to fetch friend profile.');
      } finally {
        setLoading(false);
      }
    };

    fetchFriendProfile();
  }, [id]);

  const handleSendFriendRequest = async () => {
    if (!user?._id) {
      console.error('Missing user ID');
      return;
    }

    setRequestSending(true);
    try {
      const response = await api.post(`/api/friendRequest/send`, {
        to: user._id
      });
      alert('Friend request sent successfully!');
    } catch (err: any) {
      console.error('Error sending friend request:', err);
      if (err.response?.status === 400) {
        alert(err.response?.data?.message || 'Friend request already sent or you are already friends');
      } else {
        alert('Failed to send friend request. Please try again.');
      }
    } finally {
      setRequestSending(false);
    }
  };

  if (loading) {
    return <div className="flex justify-center items-center h-screen"><p className="text-xl">Loading profile...</p></div>;
  }

  if (error) {
    return <div className="flex justify-center items-center h-screen"><p className="text-xl text-red-500">{error}</p></div>;
  }

  if (!user) {
    return <div className="flex justify-center items-center h-screen"><p className="text-xl">No profile data found.</p></div>;
  }

  return (
    <div className="bg-gray-100 min-h-screen">
      <div className="container mx-auto p-4 md:p-8">
        
        <div className="bg-white rounded-lg shadow-md p-6 mb-8 flex flex-col md:flex-row items-center gap-6">
          <img
            src={user.profilePicture?.url || '/default-profile.png'}
            alt={`Profile of ${user.name}`}
            className="w-32 h-32 md:w-40 md:h-40 object-cover rounded-full border-4 border-rose-500 shadow-lg"
          />
          <div className="flex-1 text-center md:text-left">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-800">{user.name}</h1>
            <p className="text-md text-gray-500 mt-1">{user.email}</p>
            {user.bio && <p className="text-gray-700 mt-2">{user.bio}</p>}
            <div className="flex justify-center md:justify-start gap-6 mt-4">
              <div className="text-center">
                <p className="text-xl font-bold">{posts.length}</p>
                <p className="text-sm text-gray-500">Posts</p>
              </div>
              <div className="text-center">
                <p className="text-xl font-bold">{user.followers?.length || 0}</p>
                <p className="text-sm text-gray-500">Followers</p>
              </div>
              <div className="text-center">
                <p className="text-xl font-bold">{user.following?.length || 0}</p>
                <p className="text-sm text-gray-500">Following</p>
              </div>
            </div>
          </div>
          <div className="mt-4 md:mt-0">
            <button 
              onClick={handleSendFriendRequest}
              disabled={requestSending}
              className="bg-rose-500 text-white font-bold py-2 px-6 rounded-lg hover:bg-rose-600 transition disabled:opacity-50"
            >
              {requestSending ? "Sending..." : "+ Friend Request"}
            </button>
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Posts</h2>
          {posts.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {posts.map((post) => (
                <PostCard key={post._id} post={post} />
              ))}
            </div>
          ) : (
            <div className="bg-white rounded-lg shadow-md p-8 text-center text-gray-500">
              <p>{user.name} hasn't posted anything yet.</p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

const PostCard = ({ post }: { post: IPost }) => {
  return (
    <div className="bg-white rounded-lg shadow-md overflow-hidden flex flex-col">
      {post.image && (
        <img 
          src={post.image} 
          alt="Post content" 
          className="w-full h-56 object-cover"
        />
      )}
      <div className="p-4 flex flex-col flex-grow">
        <p className="text-gray-800 mb-4 flex-grow">{post.text}</p>
        <div className="border-t pt-3 mt-auto">
          <div className="flex justify-between items-center text-sm text-gray-500">
            <div className="flex gap-4">
              <span className="flex items-center gap-1.5">
                <FaThumbsUp className="text-blue-500" /> {post.likes?.length || 0}
              </span>
              <span className="flex items-center gap-1.5">
                <FaCommentDots className="text-purple-500" /> {post.comments?.length || 0}
              </span>
            </div>
            <span>{new Date(post.createdAt).toLocaleDateString()}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default FriendProfile;