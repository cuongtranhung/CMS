import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Toolbar,
  Divider,
  Box,
  Collapse,
  Typography,
} from '@mui/material'
import {
  Dashboard as DashboardIcon,
  SportsBasketball as CourtIcon,
  EventNote as BookingIcon,
  Payment as PaymentIcon,
  CardMembership as MembershipIcon,
  People as CustomerIcon,
  EmojiEvents as TournamentIcon,
  Groups as StaffIcon,
  Inventory as InventoryIcon,
  Analytics as AnalyticsIcon,
  Campaign as MarketingIcon,
  ExpandLess,
  ExpandMore,
} from '@mui/icons-material'
import { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'

const DRAWER_WIDTH = 260

interface SidebarProps {
  mobileOpen: boolean
  onDrawerToggle: () => void
}

interface MenuItem {
  id: string
  label: string
  icon: React.ReactElement
  path: string
  children?: MenuItem[]
}

const menuItems: MenuItem[] = [
  {
    id: 'dashboard',
    label: 'Tổng quan',
    icon: <DashboardIcon />,
    path: '/dashboard',
  },
  {
    id: 'courts',
    label: 'Quản lý Sân',
    icon: <CourtIcon />,
    path: '/courts',
  },
  {
    id: 'bookings',
    label: 'Đặt sân',
    icon: <BookingIcon />,
    path: '/bookings',
  },
  {
    id: 'payments',
    label: 'Thanh toán',
    icon: <PaymentIcon />,
    path: '/payments',
  },
  {
    id: 'memberships',
    label: 'Thành viên',
    icon: <MembershipIcon />,
    path: '/memberships',
  },
  {
    id: 'customers',
    label: 'Khách hàng',
    icon: <CustomerIcon />,
    path: '/customers',
  },
  {
    id: 'tournaments',
    label: 'Giải đấu',
    icon: <TournamentIcon />,
    path: '/tournaments',
  },
  {
    id: 'staff',
    label: 'Nhân viên',
    icon: <StaffIcon />,
    path: '/staff',
  },
  {
    id: 'inventory',
    label: 'Kho hàng',
    icon: <InventoryIcon />,
    path: '/inventory',
  },
  {
    id: 'analytics',
    label: 'Báo cáo',
    icon: <AnalyticsIcon />,
    path: '/analytics',
  },
  {
    id: 'marketing',
    label: 'Marketing',
    icon: <MarketingIcon />,
    path: '/marketing',
  },
]

export const Sidebar: React.FC<SidebarProps> = ({ mobileOpen, onDrawerToggle }) => {
  const navigate = useNavigate()
  const location = useLocation()
  const [openItems, setOpenItems] = useState<string[]>([])

  const handleItemClick = (item: MenuItem) => {
    if (item.children) {
      setOpenItems((prev) =>
        prev.includes(item.id) ? prev.filter((id) => id !== item.id) : [...prev, item.id]
      )
    } else {
      navigate(item.path)
      if (mobileOpen) {
        onDrawerToggle()
      }
    }
  }

  const isSelected = (path: string) => {
    return location.pathname === path || location.pathname.startsWith(path + '/')
  }

  const renderMenuItem = (item: MenuItem, level = 0) => {
    const hasChildren = item.children && item.children.length > 0
    const isOpen = openItems.includes(item.id)
    const selected = isSelected(item.path)

    return (
      <Box key={item.id}>
        <ListItem disablePadding sx={{ display: 'block' }}>
          <ListItemButton
            selected={selected}
            onClick={() => handleItemClick(item)}
            sx={{
              minHeight: 48,
              justifyContent: 'initial',
              px: 2.5,
              pl: 2.5 + level * 2,
            }}
          >
            <ListItemIcon
              sx={{
                minWidth: 0,
                mr: 2,
                justifyContent: 'center',
                color: selected ? 'primary.main' : 'inherit',
              }}
            >
              {item.icon}
            </ListItemIcon>
            <ListItemText
              primary={item.label}
              sx={{ opacity: 1 }}
              primaryTypographyProps={{
                fontSize: 14,
                fontWeight: selected ? 600 : 400,
              }}
            />
            {hasChildren && (isOpen ? <ExpandLess /> : <ExpandMore />)}
          </ListItemButton>
        </ListItem>

        {hasChildren && (
          <Collapse in={isOpen} timeout="auto" unmountOnExit>
            <List component="div" disablePadding>
              {item.children!.map((child) => renderMenuItem(child, level + 1))}
            </List>
          </Collapse>
        )}
      </Box>
    )
  }

  const drawer = (
    <Box>
      <Toolbar>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1, width: '100%' }}>
          <CourtIcon color="primary" />
          <Typography variant="h6" noWrap component="div">
            CMS
          </Typography>
        </Box>
      </Toolbar>
      <Divider />
      <List>{menuItems.map((item) => renderMenuItem(item))}</List>
    </Box>
  )

  return (
    <Box component="nav" sx={{ width: { sm: DRAWER_WIDTH }, flexShrink: { sm: 0 } }}>
      {/* Mobile drawer */}
      <Drawer
        variant="temporary"
        open={mobileOpen}
        onClose={onDrawerToggle}
        ModalProps={{
          keepMounted: true, // Better open performance on mobile
        }}
        sx={{
          display: { xs: 'block', sm: 'none' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: DRAWER_WIDTH },
        }}
      >
        {drawer}
      </Drawer>

      {/* Desktop drawer */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', sm: 'block' },
          '& .MuiDrawer-paper': { boxSizing: 'border-box', width: DRAWER_WIDTH },
        }}
        open
      >
        {drawer}
      </Drawer>
    </Box>
  )
}
