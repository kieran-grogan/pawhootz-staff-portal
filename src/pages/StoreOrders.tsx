import React, { useEffect, useState, useMemo } from 'react';
import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  CircularProgress,
  FormControl,
  InputLabel,
  MenuItem,
  Paper,
  Select,
  Stack,
  Typography
} from '@mui/material';
import { useStaffAuth } from '@/contexts/StaffAuthContext';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import LocalShippingIcon from '@mui/icons-material/LocalShipping';

// Placeholder interface - will be replaced when store orders API is implemented
interface StoreOrder {
  id: string;
  orderNumber: string;
  customerName: string;
  items: string;
  total: string;
  status: 'Placed' | 'Ready for Pickup' | 'Shipped' | 'Completed';
  fulfillmentType: 'Pickup' | 'Delivery';
  createdAt: string;
}

const StoreOrders: React.FC = () => {
  const { locationId } = useStaffAuth();
  const [orders, setOrders] = useState<StoreOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<'all' | StoreOrder['status']>('all');

  useEffect(() => {
    if (!locationId) {
      setError('Location ID not found. Please log in again.');
      setLoading(false);
      return;
    }

    // TODO: Implement actual API call when store orders service is ready
    const loadOrders = async () => {
      setLoading(true);
      setError(null);
      try {
        // Placeholder - replace with actual API call
        // const ordersData = await getStoreOrders(locationId, { status: statusFilter });
        setOrders([]);
      } catch (err: any) {
        console.error('Error loading store orders:', err);
        setError(err.message || 'Failed to load store orders.');
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, [locationId, statusFilter]);

  const filteredOrders = useMemo(() => {
    if (statusFilter === 'all') {
      return orders;
    }
    return orders.filter((order) => order.status === statusFilter);
  }, [orders, statusFilter]);

  if (loading) {
    return (
      <Box sx={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box sx={{ p: 3 }}>
      <Stack spacing={3}>
        <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <Box>
            <Typography variant="h4" sx={{ fontWeight: 900, mb: 1 }}>
              Store Orders
            </Typography>
            <Typography variant="body2" color="text.secondary">
              Manage store order fulfillment
            </Typography>
          </Box>
          <FormControl size="small" sx={{ minWidth: 200 }}>
            <InputLabel>Filter by Status</InputLabel>
            <Select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
              label="Filter by Status"
            >
              <MenuItem value="all">All Statuses</MenuItem>
              <MenuItem value="Placed">Placed</MenuItem>
              <MenuItem value="Ready for Pickup">Ready for Pickup</MenuItem>
              <MenuItem value="Shipped">Shipped</MenuItem>
              <MenuItem value="Completed">Completed</MenuItem>
            </Select>
          </FormControl>
        </Box>

        {error && (
          <Alert severity="error" onClose={() => setError(null)}>
            {error}
          </Alert>
        )}

        {filteredOrders.length === 0 ? (
          <Paper sx={{ p: 4, textAlign: 'center' }}>
            <ShoppingCartIcon sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
            <Typography variant="h6" color="text.secondary">
              No store orders
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
              {statusFilter === 'all'
                ? 'There are no store orders at this time.'
                : `There are no orders with status "${statusFilter}" at this time.`}
            </Typography>
          </Paper>
        ) : (
          <Stack spacing={2}>
            {filteredOrders.map((order) => (
              <Card key={order.id} variant="outlined">
                <CardContent>
                  <Stack spacing={2}>
                    <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <Stack spacing={1}>
                        <Typography variant="h6" sx={{ fontWeight: 700 }}>
                          Order #{order.orderNumber}
                        </Typography>
                        <Typography variant="body2" color="text.secondary">
                          Customer: {order.customerName}
                        </Typography>
                      </Stack>
                      <Stack spacing={1} alignItems="flex-end">
                        <Chip
                          label={order.status}
                          size="small"
                          color={
                            order.status === 'Completed'
                              ? 'success'
                              : order.status === 'Ready for Pickup' || order.status === 'Shipped'
                                ? 'warning'
                                : 'default'
                          }
                        />
                        <Chip
                          icon={order.fulfillmentType === 'Delivery' ? <LocalShippingIcon /> : <CheckCircleIcon />}
                          label={order.fulfillmentType}
                          size="small"
                          variant="outlined"
                        />
                      </Stack>
                    </Box>
                    <Typography variant="body2">
                      <strong>Items:</strong> {order.items}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Total:</strong> {order.total}
                    </Typography>
                    <Box sx={{ display: 'flex', gap: 1 }}>
                      {order.status === 'Placed' && (
                        <Button variant="contained" size="small" color="primary">
                          Mark Ready for Pickup
                        </Button>
                      )}
                      {order.status === 'Ready for Pickup' && order.fulfillmentType === 'Delivery' && (
                        <Button variant="contained" size="small" color="primary">
                          Mark Shipped
                        </Button>
                      )}
                      {(order.status === 'Ready for Pickup' || order.status === 'Shipped') && (
                        <Button variant="contained" size="small" color="success">
                          Complete Order
                        </Button>
                      )}
                    </Box>
                  </Stack>
                </CardContent>
              </Card>
            ))}
          </Stack>
        )}
      </Stack>
    </Box>
  );
};

export default StoreOrders;

