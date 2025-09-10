import React, { forwardRef } from 'react';

const Post = React.memo(
  forwardRef(({ post }, ref) => {
    const formatDate = dateString => {
      return new Date(dateString).toLocaleDateString();
    };

    return (
      <div ref={ref} className="post-item">
        <div className="post-text">{post.text}</div>
        {post.image && (
          <img
            src={post.image}
            alt="post"
            className="post-image"
            loading="lazy"
            onLoad={() => console.log('Image loaded')}
            onError={() => console.log('Image failed to load')}
          />
        )}
        <div className="post-author">{post.author.name}</div>
        <div className="post-date">{formatDate(post.createdAt)}</div>
      </div>
    );
  })
);

export default Post;
