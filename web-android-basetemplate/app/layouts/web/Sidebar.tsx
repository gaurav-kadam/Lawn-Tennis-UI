import { Ionicons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { useEffect, useState } from 'react';
import { Animated, Text, TouchableOpacity } from 'react-native';

export default function Sidebar({
  menu,
  path,
  router,
  translateX,
  onClose,
  theme,
}: any) {

  const [user, setUser] = useState<any>(null);

useEffect(() => {
  const loadUser = async () => {
    const storedUser = await AsyncStorage.getItem('user');

    if (storedUser) {
      setUser(JSON.parse(storedUser));
    }
  };

  loadUser();
}, []);

const roleName =
  user?.role?.role_name ||
  user?.role_name ||
  user?.role ||
  '';

  const canAccessMenu = (item: any) => {
  if (roleName === 'Supervisor') return true;

  if (roleName === 'Admin') {
    return [
      'Dashboard',
      'Tournaments',
      'Players',
      'Officials',
      'Matches',
    ].includes(item.name);
  }

  if (roleName === 'Scorer') {
    return item.name === 'Matches';
  }

  return false;
};

  return (
    <Animated.View
      style={{
        position: 'absolute',
        left: 0,
        top: 0,
        bottom: 0,
        width: 220,
        backgroundColor: theme.colors.surface,
        padding: 20,
        borderRightWidth: 1,
        borderColor: theme.colors.border,
        transform: [{ translateX }],
        zIndex: 5,
      }}
    >
      <TouchableOpacity onPress={onClose} style={{ marginBottom: 20 }}>
        <Text style={{ color: theme.colors.primary }}>Close ✕</Text>
      </TouchableOpacity>

      {/* {menu.map((item: any) => (
        <TouchableOpacity
          key={item.path}
          onPress={() => router.replace(item.path)}
          style={{
            padding: 12,
            marginBottom: 8,
            borderRadius: 8,
            backgroundColor:
              path === item.path
                ? theme.colors.primary
                : 'transparent',
          }}
        >
          <Ionicons
            name={item?.icon}
            // size={s.iconSize}
            color={path === item.path
              ? '#fff'
              : theme.colors.textPrimary}
          />
          <Text
            style={{
              color:
                path === item.path
                  ? '#fff'
                  : theme.colors.textPrimary,
            }}
          >
            {item.name}
          </Text>
        </TouchableOpacity>
      ))} */}

      {menu.filter(canAccessMenu).map((item: any) => (
  <TouchableOpacity
    key={item.path}
    onPress={() => router.replace(item.path)}
    style={{
      padding: 12,
      marginBottom: 8,
      borderRadius: 8,
      flexDirection: 'row',
      alignItems: 'center',
      backgroundColor:
        path === item.path
          ? theme.colors.primary
          : 'transparent',
    }}
  >
    <Ionicons
      name={item?.icon}
      // size={s.iconSize}
      color={
        path === item.path
          ? theme.colors.surface
          : theme.colors.textPrimary
      }
    />

    <Text
      style={{
        marginLeft: 10,
        color:
          path === item.path
            ? '#fff'
            : theme.colors.textPrimary,
      }}
    >
      {item.name}
    </Text>
  </TouchableOpacity>
))}
    </Animated.View>
  );
}