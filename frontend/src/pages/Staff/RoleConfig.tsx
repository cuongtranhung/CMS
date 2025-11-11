import React, { useState } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  Switch,
  Button,
  Tabs,
  Tab,
  Alert,
  Snackbar,
} from '@mui/material';
import {
  Save as SaveIcon,
  CheckCircle as CheckCircleIcon,
  Cancel as CancelIcon,
} from '@mui/icons-material';

interface Permission {
  view: boolean;
  create: boolean;
  edit: boolean;
  delete: boolean;
}

interface RolePermissions {
  [key: string]: Permission;
}

interface TabPanelProps {
  children?: React.ReactNode;
  index: number;
  value: number;
}

const TabPanel: React.FC<TabPanelProps> = ({ children, value, index }) => (
  <div hidden={value !== index}>
    {value === index && <Box sx={{ py: 3 }}>{children}</Box>}
  </div>
);

const modules = [
  'Booking',
  'Court',
  'Customer',
  'Staff',
  'Payment',
  'Membership',
  'Inventory',
  'Report',
  'Settings',
];

const roles = [
  { key: 'Admin', label: 'Admin', color: 'error' },
  { key: 'Manager', label: 'Quản lý', color: 'warning' },
  { key: 'Receptionist', label: 'Lễ tân', color: 'info' },
  { key: 'Coach', label: 'Huấn luyện viên', color: 'success' },
  { key: 'Maintenance', label: 'Bảo trì', color: 'primary' },
];

const RoleConfig: React.FC = () => {
  const [tabValue, setTabValue] = useState(0);
  const [showSuccess, setShowSuccess] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Initialize permissions for all roles
  const [permissions, setPermissions] = useState<Record<string, RolePermissions>>({
    Admin: {
      Booking: { view: true, create: true, edit: true, delete: true },
      Court: { view: true, create: true, edit: true, delete: true },
      Customer: { view: true, create: true, edit: true, delete: true },
      Staff: { view: true, create: true, edit: true, delete: true },
      Payment: { view: true, create: true, edit: true, delete: true },
      Membership: { view: true, create: true, edit: true, delete: true },
      Inventory: { view: true, create: true, edit: true, delete: true },
      Report: { view: true, create: true, edit: true, delete: true },
      Settings: { view: true, create: true, edit: true, delete: true },
    },
    Manager: {
      Booking: { view: true, create: true, edit: true, delete: true },
      Court: { view: true, create: true, edit: true, delete: false },
      Customer: { view: true, create: true, edit: true, delete: false },
      Staff: { view: true, create: false, edit: false, delete: false },
      Payment: { view: true, create: true, edit: true, delete: false },
      Membership: { view: true, create: true, edit: true, delete: false },
      Inventory: { view: true, create: true, edit: true, delete: false },
      Report: { view: true, create: true, edit: false, delete: false },
      Settings: { view: true, create: false, edit: false, delete: false },
    },
    Receptionist: {
      Booking: { view: true, create: true, edit: true, delete: false },
      Court: { view: true, create: false, edit: true, delete: false },
      Customer: { view: true, create: true, edit: true, delete: false },
      Staff: { view: false, create: false, edit: false, delete: false },
      Payment: { view: true, create: true, edit: false, delete: false },
      Membership: { view: true, create: true, edit: false, delete: false },
      Inventory: { view: true, create: false, edit: false, delete: false },
      Report: { view: false, create: false, edit: false, delete: false },
      Settings: { view: false, create: false, edit: false, delete: false },
    },
    Coach: {
      Booking: { view: true, create: true, edit: false, delete: false },
      Court: { view: true, create: false, edit: false, delete: false },
      Customer: { view: true, create: false, edit: false, delete: false },
      Staff: { view: false, create: false, edit: false, delete: false },
      Payment: { view: false, create: false, edit: false, delete: false },
      Membership: { view: true, create: false, edit: false, delete: false },
      Inventory: { view: true, create: false, edit: false, delete: false },
      Report: { view: false, create: false, edit: false, delete: false },
      Settings: { view: false, create: false, edit: false, delete: false },
    },
    Maintenance: {
      Booking: { view: true, create: false, edit: false, delete: false },
      Court: { view: true, create: false, edit: true, delete: false },
      Customer: { view: false, create: false, edit: false, delete: false },
      Staff: { view: false, create: false, edit: false, delete: false },
      Payment: { view: false, create: false, edit: false, delete: false },
      Membership: { view: false, create: false, edit: false, delete: false },
      Inventory: { view: true, create: true, edit: true, delete: false },
      Report: { view: false, create: false, edit: false, delete: false },
      Settings: { view: false, create: false, edit: false, delete: false },
    },
  });

  const handlePermissionChange = (
    role: string,
    module: string,
    permission: keyof Permission,
    value: boolean
  ) => {
    setPermissions((prev) => ({
      ...prev,
      [role]: {
        ...prev[role],
        [module]: {
          ...prev[role][module],
          [permission]: value,
        },
      },
    }));
    setHasChanges(true);
  };

  const handleSave = () => {
    // In real app, save to API
    console.log('Saving permissions:', permissions);
    setShowSuccess(true);
    setHasChanges(false);
  };

  const renderPermissionTable = (role: string) => {
    const rolePerms = permissions[role];

    return (
      <TableContainer component={Paper} variant="outlined">
        <Table>
          <TableHead>
            <TableRow>
              <TableCell>Module</TableCell>
              <TableCell align="center">Xem</TableCell>
              <TableCell align="center">Tạo mới</TableCell>
              <TableCell align="center">Chỉnh sửa</TableCell>
              <TableCell align="center">Xóa</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {modules.map((module) => (
              <TableRow key={module}>
                <TableCell>
                  <Typography fontWeight="medium">{module}</Typography>
                </TableCell>
                <TableCell align="center">
                  <Switch
                    checked={rolePerms[module]?.view || false}
                    onChange={(e) =>
                      handlePermissionChange(role, module, 'view', e.target.checked)
                    }
                    color="primary"
                  />
                </TableCell>
                <TableCell align="center">
                  <Switch
                    checked={rolePerms[module]?.create || false}
                    onChange={(e) =>
                      handlePermissionChange(role, module, 'create', e.target.checked)
                    }
                    disabled={!rolePerms[module]?.view}
                    color="primary"
                  />
                </TableCell>
                <TableCell align="center">
                  <Switch
                    checked={rolePerms[module]?.edit || false}
                    onChange={(e) =>
                      handlePermissionChange(role, module, 'edit', e.target.checked)
                    }
                    disabled={!rolePerms[module]?.view}
                    color="primary"
                  />
                </TableCell>
                <TableCell align="center">
                  <Switch
                    checked={rolePerms[module]?.delete || false}
                    onChange={(e) =>
                      handlePermissionChange(role, module, 'delete', e.target.checked)
                    }
                    disabled={!rolePerms[module]?.view}
                    color="primary"
                  />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </TableContainer>
    );
  };

  return (
    <Box>
      {/* Header */}
      <Box sx={{ mb: 3, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <Typography variant="h4" fontWeight="bold">
          Cấu hình vai trò
        </Typography>
        <Button
          variant="contained"
          startIcon={<SaveIcon />}
          onClick={handleSave}
          disabled={!hasChanges}
        >
          Lưu thay đổi
        </Button>
      </Box>

      {/* Info Alert */}
      <Alert severity="info" sx={{ mb: 3 }}>
        Cấu hình quyền truy cập cho từng vai trò trong hệ thống. Thay đổi sẽ được áp dụng ngay lập tức cho tất cả nhân viên có vai trò tương ứng.
      </Alert>

      {/* Role Tabs */}
      <Card>
        <Tabs value={tabValue} onChange={(e, v) => setTabValue(v)} variant="scrollable">
          {roles.map((role) => (
            <Tab key={role.key} label={role.label} />
          ))}
        </Tabs>

        <CardContent>
          {roles.map((role, index) => (
            <TabPanel key={role.key} value={tabValue} index={index}>
              <Box sx={{ mb: 3 }}>
                <Typography variant="h6" fontWeight="bold" gutterBottom>
                  Quyền hạn: {role.label}
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Cấu hình chi tiết quyền truy cập cho vai trò {role.label.toLowerCase()}
                </Typography>
              </Box>

              {renderPermissionTable(role.key)}

              {/* Permission Summary */}
              <Box sx={{ mt: 3, p: 2, backgroundColor: 'grey.50', borderRadius: 1 }}>
                <Typography variant="subtitle2" fontWeight="bold" gutterBottom>
                  Tóm tắt quyền hạn
                </Typography>
                <Box sx={{ display: 'flex', gap: 3 }}>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Có quyền xem
                    </Typography>
                    <Typography variant="h6" fontWeight="bold">
                      {Object.values(permissions[role.key]).filter((p) => p.view).length}/{modules.length}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Có quyền tạo mới
                    </Typography>
                    <Typography variant="h6" fontWeight="bold">
                      {Object.values(permissions[role.key]).filter((p) => p.create).length}/{modules.length}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Có quyền chỉnh sửa
                    </Typography>
                    <Typography variant="h6" fontWeight="bold">
                      {Object.values(permissions[role.key]).filter((p) => p.edit).length}/{modules.length}
                    </Typography>
                  </Box>
                  <Box>
                    <Typography variant="body2" color="text.secondary">
                      Có quyền xóa
                    </Typography>
                    <Typography variant="h6" fontWeight="bold">
                      {Object.values(permissions[role.key]).filter((p) => p.delete).length}/{modules.length}
                    </Typography>
                  </Box>
                </Box>
              </Box>
            </TabPanel>
          ))}
        </CardContent>
      </Card>

      {/* Success Snackbar */}
      <Snackbar
        open={showSuccess}
        autoHideDuration={3000}
        onClose={() => setShowSuccess(false)}
        message="Đã lưu cấu hình quyền hạn thành công"
      />
    </Box>
  );
};

export default RoleConfig;
