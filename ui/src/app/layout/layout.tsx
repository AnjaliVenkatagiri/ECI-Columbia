// import React, { useEffect, useState } from 'react';
// import {
//   Box,
//   CssBaseline,
//   Drawer,
//   AppBar,
//   Toolbar,
//   Typography,
//   IconButton,
//   List,
//   ListItem,
//   ListItemText,
//   Tooltip,
//   Avatar,
//   ThemeProvider,
//   createTheme,
//   Divider,
// } from '@mui/material';
// import { Outlet, Link, useLocation } from 'react-router-dom';
// import LightModeIcon from '@mui/icons-material/LightMode';
// import DarkModeIcon from '@mui/icons-material/DarkMode';
// import MenuOpenIcon from '@mui/icons-material/MenuOpen';
// import MenuIcon from '@mui/icons-material/Menu';

// const expandedWidth = 200;
// const collapsedWidth = 70;

// const colors = {
//   light: {
//     primary: '#1d3557',
//     bg: '#f5f6fa',
//     text: '#1f2937',
//   },
// };

// export function BasicLayout() {
//   const [dark, setDark] = useState(false);
//   const [collapsed, setCollapsed] = useState(false);
//   const location = useLocation();

//   const appColors = colors.light;

//   const theme = createTheme({
//     palette: {
//       mode: dark ? 'dark' : 'light',
//       primary: { main: appColors.primary },
//       background: {
//         default: appColors.bg,
//         paper: '#ffffff',
//       },
//     },
//     typography: {
//       fontFamily: "'DM Sans','Segoe UI',sans-serif",
//     },
//   });

//   const baseRouterList = [
//     { label: 'Columbia', key: 'input', path: '/inputdata', icon: '📦' },
//   ];

//   const isActive = (path: string) => location.pathname === path;

//   return (
//     <ThemeProvider theme={theme}>
//       <Box sx={{ display: 'flex' }}>
//         <CssBaseline />

//         {/* ═════════════ TOP BAR ═════════════ */}
//         <AppBar
//           position="fixed"
//           elevation={0}
//           sx={{
//             zIndex: 1201,
//             background:
//               'linear-gradient(135deg, #1d3557 0%, #2a5298 60%, #5584AC 100%)',
//           }}
//         >
//           <Toolbar>
//             <IconButton
//               onClick={() => setCollapsed(!collapsed)}
//               sx={{ color: '#fff', mr: 1 }}
//             >
//               {collapsed ? <MenuIcon /> : <MenuOpenIcon />}
//             </IconButton>

//             <Typography sx={{ flexGrow: 1, fontWeight: 800 }}>
//               🚢 COLUMBIA
//             </Typography>

//             <IconButton
//               color="inherit"
//               onClick={() => setDark(!dark)}
//             >
//               {dark ? <LightModeIcon /> : <DarkModeIcon />}
//             </IconButton>

//             <Typography sx={{ mx: 2 }}>Shahi</Typography>

//             <Avatar sx={{ width: 32, height: 32 }}>U</Avatar>
//           </Toolbar>
//         </AppBar>

//         {/* ═════════════ SIDEBAR ═════════════ */}
//         <Drawer
//           variant="permanent"
//           sx={{
//             width: collapsed ? collapsedWidth : expandedWidth,
//             flexShrink: 0,
//             '& .MuiDrawer-paper': {
//               width: collapsed ? collapsedWidth : expandedWidth,
//               transition: 'width 0.25s ease-in-out',
//               overflowX: 'hidden',
//               boxSizing: 'border-box',
//               background: '#ffffff',
//               borderRight: '1px solid #eef0f4',
//             },
//           }}
//         >
//           <Toolbar />

//           <Divider />

//           <List sx={{ mt: 1 }}>
//             {baseRouterList.map((item) => (
//               <Tooltip
//                 key={item.key}
//                 title={collapsed ? item.label : ''}
//                 placement="right"
//               >
//                 <ListItem
//                   component={Link}
//                   to={item.path}
//                   sx={{
//                     mx: 1,
//                     my: 0.5,
//                     borderRadius: 2,
//                     display: 'flex',
//                     justifyContent: collapsed ? 'center' : 'flex-start',
//                     gap: 1,
//                     background: isActive(item.path)
//                       ? '#eaf2ff'
//                       : 'transparent',
//                     color: isActive(item.path) ? '#1d3557' : '#333',
//                     fontWeight: 600,
//                     cursor: 'pointer',
//                     '&:hover': {
//                       background: '#f1f5ff',
//                     },
//                   }}
//                 >
//                   <span style={{ fontSize: 18 }}>{item.icon}</span>

//                   {!collapsed && (
//                     <ListItemText primary={item.label} />
//                   )}
//                 </ListItem>
//               </Tooltip>
//             ))}
//           </List>
//         </Drawer>

//         {/* ═════════════ MAIN CONTENT ═════════════ */}
//         <Box
//           component="main"
//           sx={{
//             flexGrow: 1,
//             p: 3,
//             marginTop: '64px',
//             background: appColors.bg,
//             transition: 'all 0.25s ease-in-out',
//           }}
//         >
//           <Outlet />
//         </Box>
//       </Box>
//     </ThemeProvider>
//   );
// }

// export default BasicLayout;

import React, { useState } from 'react';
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
  Divider,
} from '@mui/material';

import { Outlet, Link, useLocation } from 'react-router-dom';

import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
// import MenuOpenIcon from '@mui/icons-material/MenuOpen';
// import MenuIcon from '@mui/icons-material/Menu';

const expandedWidth = 220;
const collapsedWidth = 72;

const colors = {
  light: {
    primary: '#1d3557',
    bg: '#f5f6fa',
    paper: '#ffffff',
    text: '#1f2937',
    sidebar: '#ffffff',
    hover: '#f1f5ff',
    border: '#eef0f4',
  },

  dark: {
    primary: '#111827',
    bg: '#0f172a',
    paper: '#111827',
    text: '#f9fafb',
    sidebar: '#111827',
    hover: '#1e293b',
    border: '#1f2937',
  },
};

export function BasicLayout() {
  const [dark, setDark] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

  const location = useLocation();

  const appColors = dark ? colors.dark : colors.light;

  const theme = createTheme({
    palette: {
      mode: dark ? 'dark' : 'light',

      primary: {
        main: appColors.primary,
      },

      background: {
        default: appColors.bg,
        paper: appColors.paper,
      },

      text: {
        primary: appColors.text,
      },
    },

    typography: {
      fontFamily: "'DM Sans','Segoe UI',sans-serif",
    },
  });

  const baseRouterList = [
    {
      label: 'Columbia',
      key: 'input',
      path: '/inputdata',
      icon: '👕',
    },
  ];

  const isActive = (path: string) => {
    return location.pathname === path;
  };

  return (
    <ThemeProvider theme={theme}>
      {/* <Box sx={{ display: 'flex' }}> */}
      <Box
        className={dark ? 'dark-theme' : 'light-theme'}
        sx={{ display: 'flex' }}
      >
        <CssBaseline />

        {/* ═════════════ HEADER ═════════════ */}
        <AppBar
          position="fixed"
          elevation={0}
          sx={{
            zIndex: 1201,
            background: dark
              ? 'linear-gradient(135deg, #0f172a 0%, #111827 60%, #1e293b 100%)'
              : 'linear-gradient(135deg, #1d3557 0%, #2a5298 60%, #5584AC 100%)',

            boxShadow: '0 2px 10px rgba(0,0,0,0.08)',
          }}
        >
          <Toolbar
            sx={{
              minHeight: '60px !important',
            }}
          >
            {/* LOGO / TITLE */}
            <Typography
              sx={{
                flexGrow: 1,
                fontWeight: 800,
                fontSize: 22,
                letterSpacing: 1,
                color: '#fff',
              }}
            >
              🧵 SHAHI
            </Typography>

            {/* DARK MODE */}
            <IconButton
              color="inherit"
              onClick={() => setDark(!dark)}
            >
              {dark ? <LightModeIcon /> : <DarkModeIcon />}
            </IconButton>

            {/* USER */}
            <Typography
              sx={{
                mx: 2,
                fontWeight: 600,
                color: '#fff',
              }}
            >
              Shahi
            </Typography>

            <Avatar
              sx={{
                width: 34,
                height: 34,
                background: '#ffffff22',
                fontWeight: 700,
              }}
            >
              U
            </Avatar>
          </Toolbar>
        </AppBar>

        {/* ═════════════ SIDEBAR ═════════════ */}
        <Drawer
          variant="permanent"
          sx={{
            width: collapsed ? collapsedWidth : expandedWidth,
            flexShrink: 0,

            '& .MuiDrawer-paper': {
              width: collapsed ? collapsedWidth : expandedWidth,

              transition: 'width 0.25s ease-in-out',

              overflowX: 'hidden',

              boxSizing: 'border-box',

              background: appColors.sidebar,

              borderRight: `1px solid ${appColors.border}`,
            },
          }}
        >
          {/* TOP SPACE BELOW HEADER */}
          <Toolbar />

          {/* COLLAPSE BUTTON */}
          {/* <Box
            sx={{
              display: 'flex',

              justifyContent: collapsed
                ? 'center'
                : 'flex-end',

              px: 1,
              py: 1.5,
            }}
          >
            <IconButton
              onClick={() => setCollapsed(!collapsed)}
              sx={{
                background: dark
                  ? '#1e293b'
                  : '#f5f7fb',

                borderRadius: 2,

                color: appColors.text,

                '&:hover': {
                  background: dark
                    ? '#334155'
                    : '#e8edf7',
                },
              }}
            >
              {collapsed ? <MenuIcon /> : <MenuOpenIcon />}
            </IconButton>
          </Box>

          <Divider /> */}

          {/* MENU LIST */}
          <List sx={{ mt: 1, px: 1 }}>
            {baseRouterList.map((item) => (
              <Tooltip
                key={item.key}
                title={collapsed ? item.label : ''}
                placement="right"
              >
                <ListItem
                  component={Link}
                  to={item.path}
                  onClick={() => setCollapsed(!collapsed)}
                  sx={{
                    mb: 1,

                    borderRadius: 3,

                    display: 'flex',

                    justifyContent: collapsed
                      ? 'center'
                      : 'flex-start',

                    alignItems: 'center',

                    gap: 1.5,

                    px: collapsed ? 1 : 2,

                    py: 1.3,

                    textDecoration: 'none',

                    background: isActive(item.path)
                      ? dark
                        ? '#1e3a8a'
                        : '#eaf2ff'
                      : 'transparent',

                    color: isActive(item.path)
                      ? '#60a5fa'
                      : appColors.text,

                    fontWeight: 700,

                    transition: 'all 0.2s ease',

                    '&:hover': {
                      background: appColors.hover,
                    },
                  }}
                >
                  {/* ICON */}
                  <span
                    style={{
                      fontSize: 20,
                    }}
                  >
                    {item.icon}
                  </span>

                  {/* LABEL */}
                  {!collapsed && (
                    <ListItemText
                      primary={item.label}
                      primaryTypographyProps={{
                        fontSize: 14,
                        fontWeight: 700,
                      }}
                    />
                  )}
                </ListItem>
              </Tooltip>
            ))}
          </List>
        </Drawer>

        {/* ═════════════ MAIN CONTENT ═════════════ */}
        <Box
          component="main"
          sx={{
            // flexGrow: 1,

            p: 3,

            mt: '64px',

            background: appColors.bg,

            color: appColors.text,

            minHeight: '100vh',

    transition: ' 0.25s ease-in-out', // smooth but only margin moves, not content
    width: collapsed
      ? `calc(100% - ${collapsedWidth}px)`
      : `calc(100% - ${expandedWidth}px)`,

            // transition: 'all 0.25s ease-in-out',
          }}
        >
          <Outlet />
        </Box>
      </Box>
    </ThemeProvider>
  );
}

export default BasicLayout;