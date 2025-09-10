# Frontend Interview Preparation Guide

## News Feed Machine Coding Round

### 📋 **Complete Question & Answer Summary with Code Snippets**

---

## 🎯 **1. Features & Requirements**

### **Q: What features should the news feed have?**

**A:**

- Infinite scroll is a must
- Latest news should go on top
- Scroll to top when new news is added
- Pull-to-refresh functionality

### **Q: How would you detect when user reaches bottom for infinite scroll?**

**A:**

- Use Intersection Observer on a dummy element at the end
- Place observer on 3rd or 4th last post for smooth experience
- Use useRef to keep updating the post to be observed

**Code Snippet:**

```javascript
import React, { useRef, useEffect } from 'react';

const NewsFeed = () => {
  const observerRef = useRef();
  const loadingRef = useRef();

  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting) {
          loadMorePosts();
        }
      },
      { threshold: 0.1 }
    );

    if (loadingRef.current) {
      observer.observe(loadingRef.current);
    }

    observerRef.current = observer;

    return () => observer.disconnect();
  }, []);

  return (
    <div>
      {posts.map(post => (
        <Post key={post.id} post={post} />
      ))}
      <div ref={loadingRef}>{isLoading && <LoadingSpinner />}</div>
    </div>
  );
};
```

---

## 🎯 **2. Pagination & Data Management**

### **Q: What pagination strategy would you use?**

**A:**

- Cursor-based pagination (not offset-based)
- Use post ID as cursor
- Reason: Offset-based causes duplicate data when new posts are added at top

**Code Snippet:**

```javascript
const [posts, setPosts] = useState([]);
const [cursor, setCursor] = useState(null);
const [hasMore, setHasMore] = useState(true);

const loadMorePosts = async () => {
  if (!hasMore || isLoading) return;

  const url = cursor
    ? `/api/posts?cursor=${cursor}&limit=20`
    : '/api/posts?limit=20';

  const response = await fetch(url);
  const data = await response.json();

  setPosts(prev => [...prev, ...data.posts]);
  setCursor(data.nextCursor);
  setHasMore(data.hasMore);
};
```

### **Q: How would you handle race conditions with multiple API calls?**

**A:**

- Use AbortController to cancel previous requests
- Store AbortController in useRef
- Cancel previous request before making new one

**Code Snippet:**

```javascript
const abortControllerRef = useRef();

const fetchPosts = async () => {
  // Cancel previous request
  if (abortControllerRef.current) {
    abortControllerRef.current.abort();
  }

  // Create new AbortController
  const abortController = new AbortController();
  abortControllerRef.current = abortController;

  try {
    const response = await fetch('/api/posts', {
      signal: abortController.signal,
    });
    const data = await response.json();
    setPosts(data.posts);
  } catch (error) {
    if (error.name === 'AbortError') {
      console.log('Request was aborted');
    } else {
      setError('Failed to load posts');
    }
  }
};
```

---

## 🎯 **3. State Management**

### **Q: How would you structure your React state?**

**A:**

- Normalized data structure
- State variables: posts, cursorId, current postId
- Use lookup function to get author details

**Code Snippet:**

```javascript
const [posts, setPosts] = useState([]);
const [authors, setAuthors] = useState({});
const [cursor, setCursor] = useState(null);
const [isLoading, setIsLoading] = useState(false);
const [error, setError] = useState(null);

// Normalized data structure
const normalizedData = {
  posts: [
    { id: 1, text: 'Hello', authorId: 1, createdAt: '2024-01-15' },
    { id: 2, text: 'World', authorId: 2, createdAt: '2024-01-16' },
  ],
  authors: {
    1: { id: 1, name: 'John Doe', avatar: 'john.jpg' },
    2: { id: 2, name: 'Jane Smith', avatar: 'jane.jpg' },
  },
};

// Lookup function
const getAuthor = authorId => authors[authorId] || {};
```

### **Q: How would you handle adding new posts vs appending posts?**

**A:**

- New posts at top: `setPosts([newPost, ...prevPosts])`
- Append at bottom: `setPosts([...prevPosts, ...newPosts])`
- Limit posts array to 50-100 posts for performance

**Code Snippet:**

```javascript
const MAX_POSTS = 50;

// Add new posts at top (real-time updates)
const addNewPosts = newPosts => {
  setPosts(prevPosts => {
    const updatedPosts = [...newPosts, ...prevPosts];
    return updatedPosts.length > MAX_POSTS
      ? updatedPosts.slice(0, MAX_POSTS)
      : updatedPosts;
  });
};

// Append posts at bottom (infinite scroll)
const appendPosts = morePosts => {
  setPosts(prevPosts => {
    const updatedPosts = [...prevPosts, ...morePosts];
    return updatedPosts.length > MAX_POSTS
      ? updatedPosts.slice(-MAX_POSTS)
      : updatedPosts;
  });
};
```

---

## 🎯 **4. Component Structure**

### **Q: How would you structure your components?**

**A:**

- Main NewsFeed component
- Separate Post component
- Different components for ImagePost, VideoPost, TextPost
- Same dimensions for images/videos for consistency

**Code Snippet:**

```javascript
// Main NewsFeed Component
const NewsFeed = () => {
  const [posts, setPosts] = useState([]);

  return (
    <div className="news-feed">
      <h2>News Feed</h2>
      {posts.map(post => (
        <Post key={post.id} post={post} />
      ))}
    </div>
  );
};

// Post Component with conditional rendering
const Post = ({ post }) => {
  return (
    <div className="post">
      <PostHeader author={post.author} timestamp={post.createdAt} />
      <PostContent post={post} />
      <PostActions post={post} />
    </div>
  );
};

// Conditional rendering for different content types
const PostContent = ({ post }) => {
  return (
    <div className="post-content">
      <p>{post.text}</p>

      {post.type === 'image' && (
        <img src={post.image} alt="post" className="post-image" />
      )}

      {post.type === 'video' && (
        <video src={post.video} controls className="post-video" />
      )}

      {post.type === 'multiple-images' && (
        <div className="image-gallery">
          {post.images.map((image, index) => (
            <img key={index} src={image} alt={`post ${index}`} />
          ))}
        </div>
      )}
    </div>
  );
};
```

---

## 🎯 **5. Error Handling & Loading States**

### **Q: How would you handle API failures?**

**A:**

- Show "Something went wrong" message
- Add refresh button at bottom of screen
- Maintain scroll position when retrying

**Code Snippet:**

```javascript
const [error, setError] = useState(null);
const [isLoading, setIsLoading] = useState(false);

const fetchPosts = async () => {
  setIsLoading(true);
  setError(null);

  try {
    const response = await fetch('/api/posts');
    if (!response.ok) {
      throw new Error('Failed to fetch posts');
    }
    const data = await response.json();
    setPosts(data.posts);
  } catch (error) {
    setError('Something went wrong. Please try again.');
  } finally {
    setIsLoading(false);
  }
};

// Error component
const ErrorState = ({ error, onRetry }) => (
  <div className="error-state">
    <p>{error}</p>
    <button onClick={onRetry}>Try Again</button>
  </div>
);

// Loading component
const LoadingState = () => (
  <div className="loading-state">
    <div className="spinner"></div>
    <p>Loading posts...</p>
  </div>
);
```

### **Q: How would you handle loading states?**

**A:**

- Initial load: Loading spinner or shimmer skeleton
- Infinite scroll: Spinner at bottom
- Pull-to-refresh: Spinner at top

**Code Snippet:**

```javascript
// Shimmer skeleton for posts
const PostSkeleton = () => (
  <div className="post-skeleton">
    <div className="skeleton-header">
      <div className="skeleton-avatar"></div>
      <div className="skeleton-text">
        <div className="skeleton-name"></div>
        <div className="skeleton-time"></div>
      </div>
    </div>
    <div className="skeleton-content">
      <div className="skeleton-line"></div>
      <div className="skeleton-line"></div>
      <div className="skeleton-line short"></div>
    </div>
  </div>
);

// Loading states in main component
const NewsFeed = () => {
  return (
    <div className="news-feed">
      {isInitialLoading ? (
        <div className="skeleton-list">
          {[1, 2, 3].map(i => (
            <PostSkeleton key={i} />
          ))}
        </div>
      ) : (
        <>
          {posts.map(post => (
            <Post key={post.id} post={post} />
          ))}
          {isLoadingMore && <LoadingSpinner />}
        </>
      )}
    </div>
  );
};
```

---

## 🎯 **6. Performance Optimization**

### **Q: How would you handle large lists?**

**A:**

- Limit posts array to 50-100 posts (better than virtualization)
- Use React.memo for Post components
- Use useMemo for expensive calculations
- Use useCallback for event handlers

**Code Snippet:**

```javascript
// Optimized Post component
const Post = React.memo(({ post, onLike, onComment }) => {
  return (
    <div className="post">
      <PostHeader author={post.author} />
      <PostContent post={post} />
      <PostActions post={post} onLike={onLike} onComment={onComment} />
    </div>
  );
});

// Optimized event handlers
const NewsFeed = () => {
  const handleLike = useCallback(postId => {
    setPosts(prev =>
      prev.map(post =>
        post.id === postId ? { ...post, likes: post.likes + 1 } : post
      )
    );
  }, []);

  const handleComment = useCallback((postId, comment) => {
    setPosts(prev =>
      prev.map(post =>
        post.id === postId
          ? { ...post, comments: [...post.comments, comment] }
          : post
      )
    );
  }, []);

  // Memoized filtered posts
  const filteredPosts = useMemo(() => {
    return posts.filter(post => post.isVisible);
  }, [posts]);

  return (
    <div>
      {filteredPosts.map(post => (
        <Post
          key={post.id}
          post={post}
          onLike={handleLike}
          onComment={handleComment}
        />
      ))}
    </div>
  );
};
```

---

## 🎯 **7. Real-time Updates**

### **Q: How would you detect new posts?**

**A:**

- Manual refresh (pull-to-refresh) - best approach
- Show toast if no new posts: "You're all caught up!"
- Alternative: Polling every 30 seconds, WebSocket, SSE

**Code Snippet:**

```javascript
// Pull-to-refresh implementation
const [isRefreshing, setIsRefreshing] = useState(false);
const [newPostsCount, setNewPostsCount] = useState(0);

const handlePullToRefresh = async () => {
  setIsRefreshing(true);

  try {
    const response = await fetch('/api/posts/latest');
    const newPosts = await response.json();

    if (newPosts.length === 0) {
      showToast("You're all caught up! 🎉");
    } else {
      addNewPosts(newPosts);
      setNewPostsCount(newPosts.length);
      showToast(`${newPosts.length} new posts`);
    }
  } catch (error) {
    showToast('Failed to refresh');
  } finally {
    setIsRefreshing(false);
  }
};

// Toast notification for new posts
const NewPostsNotification = ({ count, onClick }) => (
  <div className="new-posts-notification" onClick={onClick}>
    <span>{count} new posts</span>
    <button>View</button>
  </div>
);
```

---

## 🎯 **8. Complete Implementation Example**

### **Basic News Feed Component:**

```javascript
import React, { useState, useEffect, useRef, useCallback } from 'react';

const NewsFeed = () => {
  // State
  const [posts, setPosts] = useState([]);
  const [authors, setAuthors] = useState({});
  const [cursor, setCursor] = useState(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [hasMore, setHasMore] = useState(true);

  // Refs
  const abortControllerRef = useRef();
  const observerRef = useRef();
  const loadingRef = useRef();

  // Constants
  const MAX_POSTS = 50;

  // Fetch posts function
  const fetchPosts = useCallback(async (cursorParam = null) => {
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const abortController = new AbortController();
    abortControllerRef.current = abortController;

    setIsLoading(true);
    setError(null);

    try {
      const url = cursorParam
        ? `/api/posts?cursor=${cursorParam}&limit=20`
        : '/api/posts?limit=20';

      const response = await fetch(url, {
        signal: abortController.signal,
      });

      if (!response.ok) {
        throw new Error('Failed to fetch posts');
      }

      const data = await response.json();

      if (cursorParam) {
        // Append for infinite scroll
        setPosts(prev => {
          const updated = [...prev, ...data.posts];
          return updated.length > MAX_POSTS
            ? updated.slice(-MAX_POSTS)
            : updated;
        });
      } else {
        // Replace for initial load
        setPosts(data.posts);
      }

      setAuthors(prev => ({ ...prev, ...data.authors }));
      setCursor(data.nextCursor);
      setHasMore(data.hasMore);
    } catch (error) {
      if (error.name === 'AbortError') {
        console.log('Request was aborted');
      } else {
        setError('Failed to load posts');
      }
    } finally {
      setIsLoading(false);
    }
  }, []);

  // Load more posts
  const loadMorePosts = useCallback(() => {
    if (!hasMore || isLoading) return;
    fetchPosts(cursor);
  }, [hasMore, isLoading, cursor, fetchPosts]);

  // Intersection observer for infinite scroll
  useEffect(() => {
    const observer = new IntersectionObserver(
      entries => {
        if (entries[0].isIntersecting) {
          loadMorePosts();
        }
      },
      { threshold: 0.1 }
    );

    if (loadingRef.current) {
      observer.observe(loadingRef.current);
    }

    observerRef.current = observer;

    return () => observer.disconnect();
  }, [loadMorePosts]);

  // Initial load
  useEffect(() => {
    fetchPosts();
  }, [fetchPosts]);

  // Add new posts at top
  const addNewPosts = useCallback(newPosts => {
    setPosts(prev => {
      const updated = [...newPosts, ...prev];
      return updated.length > MAX_POSTS ? updated.slice(0, MAX_POSTS) : updated;
    });
  }, []);

  // Get author details
  const getAuthor = useCallback(
    authorId => {
      return authors[authorId] || {};
    },
    [authors]
  );

  if (error) {
    return (
      <div className="error-state">
        <p>{error}</p>
        <button onClick={() => fetchPosts()}>Try Again</button>
      </div>
    );
  }

  return (
    <div className="news-feed">
      <h2>News Feed</h2>

      {posts.length === 0 && isLoading ? (
        <div className="skeleton-list">
          {[1, 2, 3].map(i => (
            <PostSkeleton key={i} />
          ))}
        </div>
      ) : (
        <>
          {posts.map(post => (
            <Post key={post.id} post={post} author={getAuthor(post.authorId)} />
          ))}

          <div ref={loadingRef}>{isLoading && <LoadingSpinner />}</div>

          {!hasMore && posts.length > 0 && (
            <p className="no-more-posts">No more posts to load</p>
          )}
        </>
      )}
    </div>
  );
};

export default NewsFeed;
```

---

## 🎯 **9. CSS Styling Examples**

### **Basic Styling:**

```css
.news-feed {
  max-width: 600px;
  margin: 0 auto;
  padding: 20px;
}

.post {
  background: white;
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 16px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.post-header {
  display: flex;
  align-items: center;
  margin-bottom: 12px;
}

.post-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  margin-right: 12px;
}

.post-content {
  margin-bottom: 12px;
}

.post-image {
  width: 100%;
  height: 300px;
  object-fit: cover;
  border-radius: 8px;
}

.loading-spinner {
  display: flex;
  justify-content: center;
  padding: 20px;
}

.skeleton {
  background: linear-gradient(90deg, #f0f0f0 25%, #e0e0e0 50%, #f0f0f0 75%);
  background-size: 200% 100%;
  animation: loading 1.5s infinite;
}

@keyframes loading {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}
```

---

## 🎯 **10. Progressive Implementation Plan**

### **P0: Basic News Feed**

```javascript
// Start with this basic structure
const NewsFeed = () => {
  const [posts, setPosts] = useState(mockPosts);

  return (
    <div className="news-feed">
      <h2>News Feed</h2>
      {posts.map(post => (
        <Post key={post.id} post={post} />
      ))}
    </div>
  );
};
```

### **P1: Add Infinite Scroll**

```javascript
// Add intersection observer and pagination
const NewsFeed = () => {
  const [posts, setPosts] = useState([]);
  const [cursor, setCursor] = useState(null);
  const [hasMore, setHasMore] = useState(true);

  // Add intersection observer logic
  // Add fetchPosts function
  // Add loading states
};
```

### **P2: Add Advanced Features**

```javascript
// Add all advanced features
const NewsFeed = () => {
  // All state variables
  // AbortController
  // Error handling
  // Pull-to-refresh
  // New post notifications
  // Performance optimizations
};
```

---

_This document includes practical code snippets for every concept we discussed. Use these examples to implement the news feed step by step!_
