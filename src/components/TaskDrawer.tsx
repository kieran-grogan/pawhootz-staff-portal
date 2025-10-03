import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Checkbox,
  Chip,
  CircularProgress,
  Divider,
  Drawer,
  IconButton,
  Stack,
  TextField,
  Tooltip,
  Typography
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import HistoryIcon from '@mui/icons-material/History';
import TaskAltIcon from '@mui/icons-material/TaskAlt';
import { format } from 'date-fns';
import {
  StaffTask,
  createContactTask,
  getContactTasks,
  updateTaskCompletedStatus
} from '../../services/staff-api.service';

type TaskState = {
  open: StaffTask[];
  completed: StaffTask[];
};

export interface TaskDrawerProps {
  open: boolean;
  contactId?: string;
  contactName?: string;
  onClose: () => void;
  onSummaryChange?: (contactId: string, summary: { open: number; completed: number }) => void;
}

const emptyState: TaskState = { open: [], completed: [] };

const formatDueDateLabel = (timestamp?: number) => {
  if (!timestamp || Number.isNaN(timestamp)) {
    return null;
  }

  try {
    return format(new Date(timestamp), 'MMM d, yyyy');
  } catch (error) {
    return null;
  }
};

const TaskDrawer: React.FC<TaskDrawerProps> = ({
  open,
  contactId,
  contactName,
  onClose,
  onSummaryChange
}) => {
  const [taskState, setTaskState] = useState<TaskState>(emptyState);
  const [loadingOpen, setLoadingOpen] = useState<boolean>(false);
  const [loadingCompleted, setLoadingCompleted] = useState<boolean>(false);
  const [completedLoaded, setCompletedLoaded] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [creating, setCreating] = useState<boolean>(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [showCompleted, setShowCompleted] = useState<boolean>(false);
  const [newTaskTitle, setNewTaskTitle] = useState<string>('');
  const [newTaskDescription, setNewTaskDescription] = useState<string>('');
  const [newTaskDueDate, setNewTaskDueDate] = useState<string>('');

  const updateTaskState = useCallback(
    (updater: (state: TaskState) => TaskState) => {
      setTaskState((current) => {
        const next = updater(current);
        if (contactId) {
          onSummaryChange?.(contactId, {
            open: next.open.length,
            completed: next.completed.length
          });
        }
        return next;
      });
    },
    [contactId, onSummaryChange]
  );

  const resetForm = useCallback(() => {
    setNewTaskTitle('');
    setNewTaskDescription('');
    setNewTaskDueDate('');
  }, []);

  const loadOpenTasks = useCallback(async () => {
    if (!contactId) {
      return;
    }

    setLoadingOpen(true);
    setError(null);
    try {
      const tasks = await getContactTasks(contactId);
      updateTaskState((state) => ({ ...state, open: tasks }));
    } catch (err: any) {
      console.error('Failed to load open tasks', err);
      const message = err?.response?.data?.message ?? err?.message ?? 'Unable to load tasks.';
      setError(message);
    } finally {
      setLoadingOpen(false);
    }
  }, [contactId, updateTaskState]);

  const loadCompletedTasks = useCallback(async () => {
    if (!contactId) {
      return;
    }

    setLoadingCompleted(true);
    setError(null);
    try {
      const tasks = await getContactTasks(contactId, { completed: true });
      updateTaskState((state) => ({ ...state, completed: tasks }));
      setCompletedLoaded(true);
    } catch (err: any) {
      console.error('Failed to load completed tasks', err);
      const message = err?.response?.data?.message ?? err?.message ?? 'Unable to load completed tasks.';
      setError(message);
    } finally {
      setLoadingCompleted(false);
    }
  }, [contactId, updateTaskState]);

  useEffect(() => {
    if (open && contactId) {
      setTaskState(emptyState);
      setShowCompleted(false);
      setCompletedLoaded(false);
      setError(null);
      resetForm();
      onSummaryChange?.(contactId, { open: 0, completed: 0 });
      loadOpenTasks();
    }

    if (!open) {
      setTaskState(emptyState);
      setError(null);
      setShowCompleted(false);
      setCompletedLoaded(false);
      resetForm();
    }
  }, [open, contactId, loadOpenTasks, onSummaryChange, resetForm]);

  const handleCreateTask = useCallback(async () => {
    if (!contactId || !newTaskTitle.trim()) {
      return;
    }

    setCreating(true);
    setError(null);

    try {
      const dueDate = newTaskDueDate ? `${newTaskDueDate}T12:00:00` : undefined;
      const created = await createContactTask(contactId, {
        title: newTaskTitle.trim(),
        description: newTaskDescription.trim() || undefined,
        dueDate
      });

      updateTaskState((state) => ({
        ...state,
        open: [created, ...state.open]
      }));

      resetForm();
    } catch (err: any) {
      console.error('Failed to create task', err);
      const message = err?.response?.data?.message ?? err?.message ?? 'Unable to create task.';
      setError(message);
    } finally {
      setCreating(false);
    }
  }, [contactId, newTaskTitle, newTaskDescription, newTaskDueDate, updateTaskState, resetForm]);

  const handleToggleTask = useCallback(async (task: StaffTask, completed: boolean) => {
    if (!contactId) {
      return;
    }

    setUpdatingId(task.id);
    setError(null);
    try {
      const updated = await updateTaskCompletedStatus(contactId, task.id, completed);
      updateTaskState((state) => {
        const open = state.open.filter((item) => item.id !== task.id);
        const done = state.completed.filter((item) => item.id !== task.id);

        if (updated.completed) {
          return { open, completed: [updated, ...done] };
        }

        return { open: [updated, ...open], completed: done };
      });
    } catch (err: any) {
      console.error('Failed to update task', err);
      const message = err?.response?.data?.message ?? err?.message ?? 'Unable to update task status.';
      setError(message);
    } finally {
      setUpdatingId(null);
    }
  }, [contactId, updateTaskState]);

  const handleToggleCompletedVisibility = useCallback(() => {
    setShowCompleted((current) => {
      const next = !current;
      if (next && !completedLoaded) {
        loadCompletedTasks();
      }
      return next;
    });
  }, [completedLoaded, loadCompletedTasks]);

  const summary = useMemo(() => ({
    open: taskState.open.length,
    completed: taskState.completed.length
  }), [taskState]);

  const disableCreate = !newTaskTitle.trim() || creating;

  return (
    <Drawer
      anchor="right"
      open={open}
      onClose={onClose}
      PaperProps={{
        sx: {
          width: { xs: '100%', sm: 420, md: 480 },
          borderTopLeftRadius: { xs: 24, sm: 28 },
          borderBottomLeftRadius: { xs: 24, sm: 28 },
          overflow: 'hidden'
        }
      }}
    >
      <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
        <Box
          sx={{
            px: 3,
            py: 2.5,
            borderBottom: (theme) => `1px solid ${theme.palette.divider}`,
            bgcolor: (theme) => theme.palette.background.default
          }}
        >
          <Stack direction="row" spacing={2} alignItems="flex-start" justifyContent="space-between">
            <Box sx={{ flex: 1 }}>
              <Typography variant="h6" sx={{ fontWeight: 700 }}>
                Follow-up tasks
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {contactName ?? 'Client not available'}
              </Typography>
              <Stack direction="row" spacing={1.5} sx={{ mt: 1 }}>
                <Chip
                  size="small"
                  color="primary"
                  label={`${summary.open} open`}
                  icon={<TaskAltIcon fontSize="small" />}
                />
                <Chip
                  size="small"
                  label={`${summary.completed} completed`}
                  icon={<HistoryIcon fontSize="small" />}
                />
              </Stack>
            </Box>
            <IconButton onClick={onClose} edge="end">
              <CloseIcon />
            </IconButton>
          </Stack>
        </Box>

        <Box sx={{ px: 3, py: 2, borderBottom: (theme) => `1px solid ${theme.palette.divider}` }}>
          <Stack spacing={1.5}>
            <TextField
              label="Task title"
              placeholder="e.g. Confirm pick-up instructions"
              value={newTaskTitle}
              onChange={(event) => setNewTaskTitle(event.target.value)}
              fullWidth
            />
            <TextField
              label="Notes (optional)"
              placeholder="Add quick context for the team"
              value={newTaskDescription}
              onChange={(event) => setNewTaskDescription(event.target.value)}
              fullWidth
              multiline
              minRows={2}
            />
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} alignItems={{ xs: 'stretch', sm: 'center' }}>
              <TextField
                label="Due date"
                type="date"
                value={newTaskDueDate}
                onChange={(event) => setNewTaskDueDate(event.target.value)}
                InputLabelProps={{ shrink: true }}
                sx={{ flex: 1 }}
              />
              <Tooltip title={disableCreate ? 'Enter a task to create' : 'Create follow-up task'}>
                <span>
                  <Button
                    variant="contained"
                    onClick={handleCreateTask}
                    disabled={disableCreate}
                    startIcon={creating ? <CircularProgress size={18} /> : <AddIcon />}
                    sx={{
                      minWidth: { xs: '100%', sm: 160 },
                      alignSelf: { xs: 'stretch', sm: 'flex-start' },
                      py: 1.25,
                      fontWeight: 600
                    }}
                  >
                    Add task
                  </Button>
                </span>
              </Tooltip>
            </Stack>
          </Stack>
        </Box>

        <Box sx={{ flex: 1, overflowY: 'auto', px: 3, py: 2 }}>
          <Stack spacing={2}>
            <Stack direction="row" spacing={1} alignItems="center" justifyContent="space-between">
              <Typography variant="subtitle2" color="text.secondary">
                Open tasks
              </Typography>
              <Button
                variant="text"
                size="small"
                startIcon={<RefreshIcon fontSize="small" />}
                onClick={() => {
                  loadOpenTasks();
                  if (showCompleted) {
                    loadCompletedTasks();
                  }
                }}
              >
                Refresh
              </Button>
            </Stack>

            {error && (
              <Alert severity="error" onClose={() => setError(null)}>
                {error}
              </Alert>
            )}

            {loadingOpen ? (
              <Box sx={{ py: 6, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <CircularProgress />
              </Box>
            ) : taskState.open.length === 0 ? (
              <Box
                sx={{
                  borderRadius: 2,
                  border: (theme) => `1px dashed ${theme.palette.divider}`,
                  py: 4,
                  px: 2,
                  textAlign: 'center',
                  color: 'text.secondary'
                }}
              >
                <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                  No open tasks
                </Typography>
                <Typography variant="body2">
                  Create a follow-up above to keep the team in sync.
                </Typography>
              </Box>
            ) : (
              taskState.open.map((task) => {
                const dueLabel = formatDueDateLabel(task.dueDate);

                return (
                  <Box
                    key={task.id}
                    sx={{
                      borderRadius: 2,
                      border: (theme) => `1px solid ${theme.palette.divider}`,
                      p: 2,
                      transition: (theme) => theme.transitions.create(['box-shadow', 'transform']),
                      '&:hover': {
                        transform: 'translateY(-2px)',
                        boxShadow: (theme) => theme.shadows[2]
                      }
                    }}
                  >
                    <Stack direction="row" spacing={2} alignItems="flex-start">
                      <Checkbox
                        edge="start"
                        checked={false}
                        onChange={() => handleToggleTask(task, true)}
                        disabled={updatingId === task.id}
                      />
                      <Box sx={{ flex: 1 }}>
                        <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                          {task.title}
                        </Typography>
                        {task.body && (
                          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, whiteSpace: 'pre-wrap' }}>
                            {task.body}
                          </Typography>
                        )}
                        <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                          {dueLabel && (
                            <Chip size="small" label={`Due ${dueLabel}`} color="warning" variant="outlined" />
                          )}
                        </Stack>
                      </Box>
                    </Stack>
                  </Box>
                );
              })
            )}
          </Stack>

          <Divider sx={{ my: 3 }} />

          <Stack spacing={1.5}>
            <Button
              variant="outlined"
              color="inherit"
              onClick={handleToggleCompletedVisibility}
              startIcon={<HistoryIcon />}
            >
              {showCompleted ? 'Hide completed tasks' : 'Show completed tasks'}
            </Button>

            {showCompleted && (
              <Box>
                {loadingCompleted ? (
                  <Box sx={{ py: 3, display: 'flex', justifyContent: 'center' }}>
                    <CircularProgress size={24} />
                  </Box>
                ) : taskState.completed.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">
                    No completed tasks yet.
                  </Typography>
                ) : (
                  <Stack spacing={1.5}>
                    {taskState.completed.map((task) => {
                      const dueLabel = formatDueDateLabel(task.dueDate);

                      return (
                        <Box
                          key={task.id}
                          sx={{
                            borderRadius: 2,
                            border: (theme) => `1px solid ${theme.palette.divider}`,
                            p: 2,
                            bgcolor: (theme) => theme.palette.action.hover
                          }}
                        >
                          <Stack direction="row" spacing={2} alignItems="flex-start">
                            <Checkbox
                              edge="start"
                              checked
                              onChange={() => handleToggleTask(task, false)}
                              disabled={updatingId === task.id}
                            />
                            <Box sx={{ flex: 1 }}>
                              <Typography variant="subtitle1" sx={{ fontWeight: 600 }}>
                                {task.title}
                              </Typography>
                              {task.body && (
                                <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, whiteSpace: 'pre-wrap' }}>
                                  {task.body}
                                </Typography>
                              )}
                              <Stack direction="row" spacing={1} sx={{ mt: 1 }}>
                                {dueLabel && (
                                  <Chip size="small" label={`Due ${dueLabel}`} variant="outlined" />
                                )}
                              </Stack>
                            </Box>
                          </Stack>
                        </Box>
                      );
                    })}
                  </Stack>
                )}
              </Box>
            )}
          </Stack>
        </Box>
      </Box>
    </Drawer>
  );
};

export default TaskDrawer;
