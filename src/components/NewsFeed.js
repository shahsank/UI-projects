import React, { useEffect, useState, useCallback, useRef } from 'react';
import './NewsFeed.css'; // Create this CSS file
import Post from './Post';
import { VariableSizeList as List } from 'react-window';

const NewsFeed = () => {
  const [posts, setPosts] = useState([]);
  const [allPosts, setAllPosts] = useState([]);
  const [nextCursor, setNextCursor] = useState(null);
  const [hasMore, setHasMore] = useState(true);
  const observerRef = useRef(null);
  const observerInstanceRef = useRef(null);
  const stateRef = useRef({ hasMore: true, nextCursor: 0 });
  const [apiState, setApiState] = useState({
    isLoading: false,
    error: false,
    errorMsg: '',
  });
  // Add state for new posts
  const [newPostsAvailable, setNewPostsAvailable] = useState(false);
  const [newPostsCount, setNewPostsCount] = useState(0);

  // Update ref when state changes (but don't recreate callback)
  useEffect(() => {
    stateRef.current = { hasMore, nextCursor };
  }, [hasMore, nextCursor]);

  const texts = [
    'Another text post',
    'This is just a text Post',
    'This has an image',
    'This is a text-only post',
    'This post has an image',
    'Another text post',
    'This is just a text Post',
    'This has an image',
    'This is a text-only post',
    'This post has an image',
  ];
  const images = [
    '/images/1.jpeg',
    '/images/2.jpeg',
    '/images/3.jpeg',
    '/images/4.jpeg',
    '/images/5.jpeg',
  ];
  const authors = [
    'John Doe',
    'Jane Smith',
    'Bob Wilson',
    'John Doe',
    'Jane Smith',
    'Bob Wilson',
    'John Doe',
    'Jane Smith',
    'Bob Wilson',
    'John Doe',
  ];
  const createdAt = [
    '2024-01-15T10:30:00Z',
    '2024-01-15T11:00:00Z',
    '2024-01-15T12:00:00Z',
    '2024-01-15T10:30:00Z',
    '2024-01-15T11:00:00Z',
    '2024-01-15T12:00:00Z',
    '2024-01-15T10:30:00Z',
    '2024-01-15T11:00:00Z',
    '2024-01-15T12:00:00Z',
    '2024-01-15T10:30:00Z',
  ];

  const generateMockPosts = useCallback(() => {
    const mockPosts = [];
    for (let i = 0; i < 100; i++) {
      const post = {
        id: i + 1,
        text: texts[i % 10],
        image: Math.random() > 0.5 ? images[i % 10] : null,
        author: { id: i + 1, name: authors[i % 10] },
        createdAt: createdAt[i % 10],
        type: i % 2 === 0 ? 'text' : 'image',
      };
      mockPosts.push(post);
    }
    setAllPosts([...mockPosts]);
  }, []);

  const fetchPosts = useCallback(
    (id = 0) => {
      setApiState({ isLoading: true, error: false, errorMsg: '' });

      return new Promise((resolve, reject) => {
        // Add artificial delay to simulate API call
        setTimeout(() => {
          let newPosts = [];
          if (id === 0) {
            newPosts = allPosts.slice(0, 20);
          } else {
            newPosts = allPosts.slice(id, id + 20);
          }

          const hasMore = id + 20 < allPosts.length;
          const nextCursor = hasMore ? id + 20 : null;

          const num = Math.random();
          // if(num > 0.5) { // Reduced failure rate to 30%
          //   reject(new Error('Error fetching posts')); // Use proper Error object
          // }

          resolve({ posts: newPosts, nextCursor, hasMore });
        }, 2000); // 1 second delay
      });
    },
    [allPosts]
  );

  useEffect(() => {
    generateMockPosts();
  }, []);

  // const observerCallback = useCallback((entries) => {
  //   entries.forEach((entry) => {
  //     if(entry.isIntersecting && hasMore) {
  //       fetchPosts(nextCursor).then((data) => {
  //         setPostData(data);
  //       })
  //     }
  //   })
  // }, [hasMore, nextCursor, fetchPosts]);

  // Stable callback that never changes
  const observerCallback = useCallback(
    entries => {
      entries.forEach(entry => {
        if (
          entry.isIntersecting &&
          stateRef.current.hasMore &&
          !apiState.isLoading
        ) {
          fetchPosts(stateRef.current.nextCursor)
            .then(data => {
              setApiState({ isLoading: false, error: false, errorMsg: '' });
              setPostData(data);
            })
            .catch(error => {
              setApiState({
                isLoading: false,
                error: true,
                errorMsg: error.message,
              });
            });
        }
      });
    },
    [fetchPosts, apiState.isLoading]
  ); // Only depends on fetchPosts

  useEffect(() => {
    // Create observer only once
    observerInstanceRef.current = new IntersectionObserver(observerCallback, {
      threshold: 0.1,
    });

    return () => {
      if (observerInstanceRef.current) {
        observerInstanceRef.current.disconnect();
      }
    };
  }, [observerCallback]);

  useEffect(() => {
    if (observerInstanceRef.current && observerRef.current) {
      observerInstanceRef.current.observe(observerRef.current);
    }
  }, [posts]);

  const setPostData = data => {
    setPosts(prevPosts => [...prevPosts, ...data.posts]);
    setNextCursor(data.nextCursor);
    setHasMore(data.hasMore);
  };

  const handleRefresh = () => {
    setApiState({ isLoading: true, error: false, errorMsg: '' });
    setPosts([]);
    setNextCursor(0);
    setHasMore(true);
    fetchPosts()
      .then(data => {
        setPostData(data);
        setApiState({ isLoading: false, error: false, errorMsg: '' });
      })
      .catch(error => {
        setApiState({ isLoading: false, error: true, errorMsg: error.message });
      });
  };

  // Memoize getItemSize to prevent recalculations
  const getItemSize = useCallback(
    index => {
      const post = posts[index];
      return post?.image ? 440 : 125; // Add null check
    },
    [posts]
  );

  useEffect(() => {
    fetchPosts()
      .then(data => {
        setPostData(data);
        setApiState({ isLoading: false, error: false, errorMsg: '' });
      })
      .catch(error => {
        setApiState({ isLoading: false, error: true, errorMsg: error.message });
      });
  }, [allPosts]);

  // Simulate new posts every 30 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      // Generate 10 new posts
      const count = Math.floor(Math.random() * 10) + 1;
      setNewPostsCount(count);
      setNewPostsAvailable(count > 5 ? true : false);
    }, 30000); // 30 seconds

    return () => clearInterval(interval);
  }, []);

  const debounce = (func, delay) => {
    let timeoutId;
    return (...args) => {
      clearTimeout(timeoutId);
      timeoutId = setTimeout(() => func.apply(this, args), delay);
    };
  };

  const handleScroll = useCallback(
    debounce(({ scrollOffset, scrollUpdateWasRequested }) => {
      if (!scrollUpdateWasRequested && scrollOffset > 0) {
        const listHeight = 800; // Match your List height
        const scrollPosition = scrollOffset + listHeight;

        // Calculate total height more efficiently
        let totalHeight = 0;
        for (let i = 0; i < posts.length; i++) {
          totalHeight += getItemSize(i);
        }

        // Load more when scrolled to bottom (within 200px)
        if (
          scrollPosition >= totalHeight - 200 &&
          stateRef.current.hasMore &&
          !apiState.isLoading
        ) {
          console.log('Loading more posts...'); // Debug log
          fetchPosts(stateRef.current.nextCursor)
            .then(data => {
              setApiState({ isLoading: false, error: false, errorMsg: '' });
              setPostData(data);
            })
            .catch(error => {
              setApiState({
                isLoading: false,
                error: true,
                errorMsg: error.message,
              });
            });
        }
      }
    }, 100),
    [fetchPosts, getItemSize, apiState.isLoading]
  );

  return (
    <div className="news-feed">
      <h2>News Feed</h2>

      {/* Refresh button at top */}
      {newPostsAvailable && (
        <div className="refresh-section">
          <button className="refresh-btn" onClick={handleRefresh}>
            <div className="new-posts-count">
              {newPostsCount} new posts available 🔄
            </div>
          </button>
        </div>
      )}
      {/* <div className="refresh-section">
      <button 
        className="refresh-btn"
        onClick={handleRefresh}
        disabled={apiState.isLoading}
      >
        {apiState.isLoading ? 'Refreshing...' : '🔄 Refresh Feed'}
      </button>
    </div> */}

      <div className="post-lists">
        {/* {posts.length > 0 && posts.map((post, index) => (
          <Post ref={index === posts.length - 3 ? observerRef : null} key={post.id} post={post} />
        ))} */}
        {posts.length > 0 && (
          <List
            height={800}
            itemCount={posts.length}
            itemSize={getItemSize}
            width="100%"
            onScroll={handleScroll}
            className="virtualized-list"
          >
            {({ index, style }) => (
              <div style={style}>
                <Post post={posts[index]} />
              </div>
            )}
          </List>
        )}
      </div>
      {/* Loading indicator at the bottom */}
      {apiState.isLoading && (
        <div className="loading-indicator">
          <div className="spinner"></div>
        </div>
      )}

      {apiState.error && (
        <div className="error-indicator">
          <div>Error: {apiState.errorMsg}</div>
          <button
            onClick={() => {
              // Clear error state and start loading
              setApiState({ isLoading: true, error: false, errorMsg: '' });

              // Call fetchPosts and handle the promise
              fetchPosts(stateRef.current.nextCursor)
                .then(data => {
                  setApiState({ isLoading: false, error: false, errorMsg: '' });
                  setPostData(data);
                })
                .catch(error => {
                  setApiState({
                    isLoading: false,
                    error: true,
                    errorMsg: error.message,
                  });
                });
            }}
          >
            Retry
          </button>
        </div>
      )}
    </div>
  );
};

export default NewsFeed;
