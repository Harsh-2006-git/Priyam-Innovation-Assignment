import { useState, useEffect, useRef } from 'react';
import {
  Card, CardContent, TextField, Typography, Grid, Button, Box, IconButton,
  Dialog, DialogTitle, DialogContent, DialogActions, Snackbar, Alert,
  Pagination, Stack
} from '@mui/material';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import SyncIcon from '@mui/icons-material/Sync';
import SearchIcon from '@mui/icons-material/Search';
import AddIcon from '@mui/icons-material/Add';
import InputAdornment from '@mui/material/InputAdornment';

function PostsBoard() {
  const [posts, setPosts] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [editingPost, setEditingPost] = useState(null);
  const [creatingPost, setCreatingPost] = useState({ open: false, title: '', body: '' });
  const [toast, setToast] = useState({ open: false, message: '', severity: 'success' });
  const [page, setPage] = useState(1);
  const ITEMS_PER_PAGE = 20;

  const ws = useRef(null);
  const searchTimeout = useRef(null);
  const BACKEND_URL = import.meta.env.VITE_BACKEND_URL || 'http://localhost:5000';
  const WS_URL = BACKEND_URL.replace(/^http/, 'ws');

  useEffect(() => {
    ws.current = new WebSocket(WS_URL);

    ws.current.onopen = () => console.log('Connected to WebSocket');

    ws.current.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        if (message.type === 'searchResults') {
          setPosts(message.data);
          setPage(1);
        }
      } catch (err) {
        console.error('WebSocket parse error:', err);
      }
    };

    fetchAllPosts();

    return () => {
      if (ws.current) ws.current.close();
    };
  }, [WS_URL, BACKEND_URL]);

  const fetchAllPosts = () => {
    fetch(`${BACKEND_URL}/api/posts`)
      .then(async res => {
        if (!res.ok) throw new Error(await res.text());
        return res.json();
      })
      .then(data => {
        if (Array.isArray(data)) {
          setPosts(data.reverse());
        }
        setPage(1);
      })
      .catch(err => {
        console.error('Fetch posts error:', err);
        showToast('Database connection error.', 'error');
      });
  };

  const handleSearch = (e) => {
    const query = e.target.value;
    setSearchQuery(query);

    if (searchTimeout.current) clearTimeout(searchTimeout.current);

    searchTimeout.current = setTimeout(() => {
      if (ws.current && ws.current.readyState === WebSocket.OPEN) {
        if (query.trim() === '') {
          fetchAllPosts();
        } else {
          ws.current.send(JSON.stringify({ type: 'search', query }));
        }
      }
    }, 150); // fast 150ms debounce for rapid instant feel, preventing server overload
  };

  const fetchAndStorePosts = () => {
    showToast('Fetching posts from external API...', 'info');
    fetch(`${BACKEND_URL}/api/fetch-posts`)
      .then(async res => {
        if (!res.ok) throw new Error(await res.text());
        return res.json();
      })
      .then(data => {
        const msgStr = data?.message || '';
        showToast(msgStr.includes('success') ? msgStr : 'Fetch complete.', 'success');
        fetchAllPosts();
      })
      .catch(err => {
        console.error('Fetch and store error:', err);
        showToast('Fetch failed. Ensure backend database is connected.', 'error');
      });
  };

  const showToast = (message, severity = 'success') => {
    setToast({ open: true, message, severity });
  };

  const handleDelete = async (id) => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/posts/${id}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        showToast('Post deleted successfully.', 'success');
        setPosts(posts.filter(p => p.id !== id));
      }
    } catch (err) {
      showToast('Failed to delete post.', 'error');
    }
  };

  const saveEdit = async () => {
    if (!editingPost) return;
    try {
      const response = await fetch(`${BACKEND_URL}/api/posts/${editingPost.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: editingPost.title, body: editingPost.body })
      });
      if (response.ok) {
        const updated = await response.json();
        setPosts(posts.map(p => p.id === updated.id ? updated : p));
        showToast('Post updated successfully.', 'success');
        setEditingPost(null);
      }
    } catch (err) {
      showToast('Failed to update post.', 'error');
    }
  };

  const createNewPost = async () => {
    try {
      const response = await fetch(`${BACKEND_URL}/api/posts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ title: creatingPost.title, body: creatingPost.body })
      });
      if (response.ok) {
        const newPost = await response.json();
        setPosts([newPost, ...posts]);
        showToast('New post created successfully.', 'success');
        setCreatingPost({ open: false, title: '', body: '' });
      }
    } catch (err) {
      showToast('Failed to create post.', 'error');
    }
  }

  const handlePageChange = (event, value) => {
    setPage(value);
    window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const totalPages = Math.ceil(posts.length / ITEMS_PER_PAGE);
  const currentDisplayedPosts = posts.slice((page - 1) * ITEMS_PER_PAGE, page * ITEMS_PER_PAGE);

  return (
    <Box sx={{ pb: 4, width: '100%' }}>
      <Box sx={{ display: 'flex', flexDirection: { xs: 'column', md: 'row' }, width: '100%', alignItems: 'center', mb: { xs: 6, md: 8 }, gap: { xs: 3, md: 2 } }}>
        <TextField
          fullWidth
          placeholder="Search posts instantly..."
          variant="outlined"
          value={searchQuery}
          onChange={handleSearch}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon color="primary" />
              </InputAdornment>
            ),
          }}
          sx={{ flexGrow: 1 }}
        />
        <Box sx={{ display: 'flex', flexDirection: 'row', width: { xs: '100%', md: 'auto' }, gap: 2 }}>
          <Button
            variant="outlined"
            color="secondary"
            startIcon={<AddIcon />}
            onClick={() => setCreatingPost({ open: true, title: '', body: '' })}
            sx={{
              flex: 1,
              px: { xs: 2, md: 3 },
              py: { xs: 1.2, md: 1.5 },
              fontSize: { xs: '0.8rem', sm: '0.9rem' },
              borderRadius: '12px',
              whiteSpace: 'nowrap',
              textTransform: 'none',
              fontWeight: 600,
            }}
          >
            Add Post
          </Button>
          <Button
            variant="contained"
            color="primary"
            startIcon={<SyncIcon />}
            onClick={fetchAndStorePosts}
            sx={{
              flex: 1.5,
              fontWeight: 'bold',
              whiteSpace: 'nowrap',
              px: { xs: 2, md: 3 },
              py: { xs: 1.2, md: 1.5 },
              fontSize: { xs: '0.8rem', sm: '0.9rem' },
              borderRadius: '12px',
              textTransform: 'none',
              boxShadow: '0 4px 15px rgba(99, 102, 241, 0.4)',
            }}
          >
            Fetch Data
          </Button>
        </Box>
      </Box>

      {totalPages > 1 && (
        <Stack spacing={2} sx={{ mb: 4, alignItems: 'center' }}>
          <Pagination
            count={totalPages}
            page={page}
            onChange={handlePageChange}
            color="secondary"
            size="large"
            sx={{
              '& .MuiPaginationItem-root': {
                color: 'white',
              }
            }}
          />
        </Stack>
      )}

      <Grid container spacing={3} alignItems="stretch" sx={{ width: '100%', m: 0 }}>
        {currentDisplayedPosts.map(post => (
          <Grid item xs={12} key={post.id} sx={{ display: 'flex', width: '100%' }}>
            <Card
              sx={{
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                position: 'relative',
              }}
            >
              <Box sx={{
                position: 'absolute', top: 0, left: 0, width: '4px', height: '100%',
                backgroundColor: '#6366f1'
              }} />
              <CardContent sx={{ flexGrow: 1, pl: 3, pt: 2, pb: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                  <Typography variant="caption" sx={{ color: 'primary.main', fontWeight: 'bold', textTransform: 'uppercase', letterSpacing: 1, mb: 1, display: 'block' }}>
                    Post #{post.id}
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 0.5 }}>
                    <IconButton size="small" onClick={() => setEditingPost(post)}>
                      <EditIcon fontSize="small" />
                    </IconButton>
                    <IconButton size="small" onClick={() => handleDelete(post.id)}>
                      <DeleteIcon fontSize="small" />
                    </IconButton>
                  </Box>
                </Box>
                <Typography variant="h6" gutterBottom sx={{ fontWeight: 600, lineHeight: 1.3 }}>
                  {post.title}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                  {post.body}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      {posts.length === 0 && (
        <Box sx={{ textAlign: 'center', mt: 8, opacity: 0.6 }}>
          <Typography variant="h5">No posts found.</Typography>
          <Typography variant="subtitle1">Search for something else or fetch data from the API.</Typography>
        </Box>
      )}

      {totalPages > 1 && (
        <Stack spacing={2} sx={{ mt: 6, mb: 2, alignItems: 'center' }}>
          <Pagination
            count={totalPages}
            page={page}
            onChange={handlePageChange}
            color="primary"
            size="large"
            sx={{
              '& .MuiPaginationItem-root': {
                color: 'white',
              }
            }}
          />
        </Stack>
      )}

      <Dialog
        open={creatingPost.open}
        onClose={() => setCreatingPost({ ...creatingPost, open: false })}
        PaperProps={{
          style: {
            backgroundColor: 'rgba(30, 41, 59, 1)',
          }
        }}
        disableRestoreFocus
      >
        <DialogTitle sx={{ color: 'white' }}>
          Create New Post
        </DialogTitle>
        <DialogContent sx={{ mt: 2, minWidth: { xs: '300px', sm: '500px' } }}>
          <TextField
            autoFocus
            margin="dense"
            label="Title"
            type="text"
            fullWidth
            variant="outlined"
            value={creatingPost.title}
            onChange={(e) => setCreatingPost({ ...creatingPost, title: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Content"
            type="text"
            fullWidth
            multiline
            rows={4}
            variant="outlined"
            value={creatingPost.body}
            onChange={(e) => setCreatingPost({ ...creatingPost, body: e.target.value })}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setCreatingPost({ ...creatingPost, open: false })} color="inherit">Cancel</Button>
          <Button onClick={createNewPost} color="primary" variant="contained">
            Save Post
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={!!editingPost}
        onClose={() => setEditingPost(null)}
        PaperProps={{
          style: {
            backgroundColor: 'rgba(30, 41, 59, 1)',
          }
        }}
        disableRestoreFocus
      >
        <DialogTitle sx={{ color: 'white' }}>
          Edit Post #{editingPost?.id}
        </DialogTitle>
        <DialogContent sx={{ mt: 2, minWidth: { xs: '300px', sm: '500px' } }}>
          <TextField
            autoFocus
            margin="dense"
            label="Title"
            type="text"
            fullWidth
            variant="outlined"
            value={editingPost?.title || ''}
            onChange={(e) => setEditingPost({ ...editingPost, title: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            margin="dense"
            label="Content"
            type="text"
            fullWidth
            multiline
            rows={4}
            variant="outlined"
            value={editingPost?.body || ''}
            onChange={(e) => setEditingPost({ ...editingPost, body: e.target.value })}
          />
        </DialogContent>
        <DialogActions sx={{ p: 2 }}>
          <Button onClick={() => setEditingPost(null)} color="inherit">Cancel</Button>
          <Button onClick={saveEdit} color="secondary" variant="contained">
            Save Changes
          </Button>
        </DialogActions>
      </Dialog>

      <Snackbar
        open={toast.open}
        autoHideDuration={2000}
        onClose={() => setToast({ ...toast, open: false })}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
      >
        <Alert severity={toast.severity} sx={{ width: '100%', variant: 'filled' }}>
          {toast.message}
        </Alert>
      </Snackbar>
    </Box>
  );
}

export default PostsBoard;
