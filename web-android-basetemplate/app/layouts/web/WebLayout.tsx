import { usePathname, useRouter } from 'expo-router';
import { useEffect, useRef, useState } from 'react';
import { Animated, View } from 'react-native';

import { useTheme } from '../../../theme/themeContext';

import { useFullscreenStore } from '../../../stores/fullscreen.store';

import Content from './Content';
import Footer from './Footer';
import Header from './Header';
import Sidebar from './Sidebar';

export default function WebLayout({ children }: any) {

  const router = useRouter();
  const path = usePathname();

  const theme = useTheme();

  const { isFullscreen } =
    useFullscreenStore();

  const sidebarWidth = 220;

  const [isSidebarOpen, setSidebarOpen] =
    useState(true);

  const anim =
    useRef(new Animated.Value(1)).current;

  const menu = [
   /* { name: 'Dashboard', path: '/dashboard' },*/
   { name: 'Dashboard', icon:'home',path: '/dashboard1' },
    { name: 'Tournaments',icon:'trophy',path: '/tournaments' },
    { name: 'Players', icon:'people',path: '/players' },
    { name: 'Officials', icon:'shield', path: '/officials' },
    { name: 'Matches',icon:'list' ,path: '/matches' },
    { name: 'MatchScreen', icon : 'person', path: '/MatchScreen' },
    { name: 'User Management',icon:'person', path: '/users' },
    { name: 'Tennis Match', path: '/StartTennisMatch', icon: 'tennisball' },
  ];

  useEffect(() => {

    Animated.timing(anim, {
      toValue: isSidebarOpen ? 1 : 0,
      duration: 250,
      useNativeDriver: false,
    }).start();

  }, [isSidebarOpen]);

  const sidebarTranslate = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [-sidebarWidth, 0],
  });

  const contentMargin = anim.interpolate({
    inputRange: [0, 1],
    outputRange: [0, sidebarWidth],
  });

  return (
    <View style={{ flex: 1 }}>

      {/* ================= HEADER ================= */}

      {!isFullscreen && (
        <Header
          onToggle={() =>
            setSidebarOpen(!isSidebarOpen)
          }
          theme={theme}
        />
      )}

      {/* ================= BODY ================= */}

      <View
        style={{
          flex: 1,
          flexDirection: 'row',
        }}
      >

        {/* ================= SIDEBAR ================= */}

        {!isFullscreen && (
          <Sidebar
            menu={menu}
            path={path}
            router={router}
            translateX={sidebarTranslate}
            onClose={() =>
              setSidebarOpen(false)
            }
            theme={theme}
          />
        )}
        

        {/* ================= CONTENT ================= */}

        <Content
          marginLeft={
            isFullscreen
              ? 0
              : contentMargin
          }
          theme={theme}
        >
          {children}
        </Content>

      </View>

      {/* ================= FOOTER ================= */}

      {!isFullscreen && (
        <Footer theme={theme} />
      )}

    </View>
  );
}