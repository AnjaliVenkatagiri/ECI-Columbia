import React, { useEffect, useState } from 'react';
import {
  Box,
  CssBaseline,
  Drawer,
  AppBar,
  Toolbar,
  Typography,
  IconButton,
  List,
  ListItem,
  ListItemText,
  Tooltip,
  Avatar,
  ThemeProvider,
  createTheme,
} from '@mui/material';
import { Outlet, Link } from 'react-router-dom';
import { LogoutOutlined } from '@mui/icons-material';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import { styled } from '@mui/system';

const drawerWidth = 120;

const DrawerHeader = styled('div')(({ theme }) => ({
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'flex-end',
  overflowY: 'auto',
}));

const colors = {
  dayMode: {
    primaryColor: '#283593', // Dark Indigo
    secondaryColor: '#FFB74D', // Amber (Accent Color)
    backgroundColor: '#212121', // Dark Background
    textColor: '#E0E0E0', // Light Gray Text
  },
  darkMode: {
    primaryColor: '#03A9F4', // Light Blue
    secondaryColor: '#4CAF50', // Green (Accent Color)
    backgroundColor: '#FFFFFF', // Light Background
    textColor: '#212121', // Dark Text
  },
};

export function BasicLayout() {
  const [dark, setDark] = useState(true);
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [userDetails, setUserDetails] = useState({
    name: 'User Name',
    email: '@shahi.co.in',
  });
  const [appColors, setAppColors] = useState(colors.dayMode);

  useEffect(() => {
    setAppColors(dark ? colors.darkMode : colors.dayMode);
  }, [dark]);

  const theme = createTheme({
    palette: {
      mode: dark ? 'dark' : 'light',
      primary: {
        main: appColors.primaryColor,
      },
      secondary: {
        main: appColors.secondaryColor,
      },
      background: {
        default: appColors.backgroundColor,
        paper: appColors.backgroundColor,
      },
      text: {
        primary: appColors.textColor,
      },
    },
  });

  const handleLogout = () => {
    localStorage.clear();
  };

  const handleModeChange = () => {
    setDark(!dark);
  };

  const handleMenu = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleClose = () => {
    setAnchorEl(null);
  };

  let baseRouterList = [
    {
      label: 'Columbia',
      key: 'input',
      path: '/inputdata',
    },
    // {
    //   label: 'Master',
    //   key: 'master',
    //   path: '/masterdata',
    // },
  ];

  return (
    <ThemeProvider theme={theme}>
      <Box sx={{ display: 'flex' }}>
        <CssBaseline />
        <AppBar
          position="fixed"
          sx={{ zIndex: (theme) => theme.zIndex.drawer + 1 }}
        >
          <Toolbar style={{ backgroundColor: appColors.primaryColor }}>
            <Typography
              variant="h6"
              noWrap
              component="div"
              sx={{ flexGrow: 1 }}
              fontStyle={'italic'}
              fontWeight={'bold'}
              fontSize={'30px'}
            >
              Columbia
            </Typography>
            <Tooltip title="Switch mode">
              <IconButton color="inherit" onClick={handleModeChange}>
                {dark ? <LightModeIcon /> : <DarkModeIcon />}
              </IconButton>
            </Tooltip>
            <Typography
              variant="h6"
              noWrap
              component="div"
              sx={{ marginLeft: 'auto', marginRight: 2 }}
            >
              Shahi
            </Typography>
            <Tooltip title="User Details">
              <IconButton color="inherit" onClick={handleMenu}>
                <Avatar>{userDetails.name.charAt(0)}</Avatar>
              </IconButton>
            </Tooltip>
          </Toolbar>
        </AppBar>
        <Drawer
          variant="permanent"
          sx={{
            width: drawerWidth,
            flexShrink: 0,
            [`& .MuiDrawer-paper`]: {
              width: drawerWidth,
              boxSizing: 'border-box',
            },
          }}
        >
          <DrawerHeader />
          <List>
            {/* {baseRouterList.map((item) => (
              <ListItem 
                key={item.key} 
                component={Link} 
                to={item.path}
                sx={{ cursor: 'pointer' }}  // Add cursor pointer for button-like behavior
              >
                <ListItemText primary={item.label} />
              </ListItem>
            ))} */}
            {baseRouterList.map((item) => (
              <ListItem
                key={item.key}
                component={Link}
                to={item.path}
                sx={{
                  cursor: 'pointer',
                  textDecoration: 'none',
                  color: 'inherit',
                }}
                style={{top:'100px'}}
              >
                <ListItemText primary={item.label} />
              </ListItem>
            ))}
          </List>
        </Drawer>
        <Box
          component="main"
          sx={{
            flexGrow: 1,
            p: 3,
            overflow: 'auto',
            height: '100vh',
            marginTop: '64px',
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </ThemeProvider>
  );
}

export default BasicLayout;
