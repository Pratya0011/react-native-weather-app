import {
  StyleSheet,
  Text,
  View,
  ImageBackground,
  Image,
  ScrollView,
} from 'react-native';
import React, { useEffect, useState, useRef } from 'react';
import axios from 'axios';
import { WEATHER_API_KEY, BASE_URL } from '@env';
import { ActivityIndicator, MD2Colors } from 'react-native-paper';
import dayjs from 'dayjs';
import { TextInput } from 'react-native-paper';

const Home = () => {
  const [location, setLocation] = useState<string>('');
  const [weatherData, setWeatherData] = useState<any>({});
  const [forecastData, setForecastData] = useState<any>({});
  const [loading, setLoading] = useState<boolean>(false);
  const debounceTimer = useRef<any>(null);

  useEffect(() => {
    getLocationApi(location);
  }, []);

  useEffect(() => {
    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    debounceTimer.current = setTimeout(() => getLocationApi(location), 500);

    return () => clearTimeout(debounceTimer.current);
  }, [location]);

  const getLocationApi = async (loc: string) => {
    setLoading(true);
    try {
      const response = await axios.get(
        `${BASE_URL}/current.json?key=${WEATHER_API_KEY}&q=${loc || 'Kolkata'}`,
      );
      console.log('Response: ', response.data);
      setWeatherData(response.data);
      getLocationForecastApi(loc);
    } catch (err) {
      console.log('Error: ', err);
    } finally {
      setLoading(false);
    }
  };
  const getLocationForecastApi = async (loc: string) => {
    setLoading(true);
    try {
      const response = await axios.get(
        `${BASE_URL}/forecast.json?key=${WEATHER_API_KEY}&q=${
          loc || 'Kolkata'
        }&dt=${dayjs().format('YYYY-MM-DD')}&days=14`,
      );
      console.log('Response: ', response.data);
      setForecastData(response.data.forecast.forecastday[0]);
    } catch (err) {
      console.log('Error: ', err);
    } finally {
      setLoading(false);
    }
  };
  console.log(loading);
  return (
    <View style={styles.background}>
      {loading ? (
        <View style={[styles.overlay]}>
          <ActivityIndicator animating={true} color={'#000'} size={40} />
        </View>
      ) : (
        <ImageBackground
          source={require('../assets/blured.jpg')}
          style={styles.overlay}
          resizeMode="cover"
        >
          <TextInput
            label="Enter Location"
            placeholder="Enter Location"
            textColor="#fff"
            activeOutlineColor="#fff"
            // outlineColor="#fff"
            style={styles.input}
            mode="outlined"
            value={location}
            onChangeText={text => setLocation(text)}
          />
          <View style={styles.topContainer}>
            <Text style={styles.region}>
              {weatherData?.location?.name +
                ' ' +
                weatherData?.location?.region +
                ' ' +
                weatherData?.location?.country}
            </Text>
            <Text
              style={[
                styles.text,
                { fontSize: 15, fontWeight: 400, marginBottom: 15 },
              ]}
            >
              {dayjs().format('dddd, MMMM D')}
            </Text>
            <View style={{ alignItems: 'center', gap: 5 }}>
              <Image
                style={styles.icon}
                source={{
                  uri: 'https:' + weatherData?.current?.condition?.icon,
                }}
              />

              <Text style={styles.text}>{weatherData?.current?.temp_c}°C </Text>
              <Text style={styles.text}>
                {weatherData?.current?.condition?.text}
              </Text>
              <Text style={[styles.text, { fontSize: 15, fontWeight: 400 }]}>
                {'Feels like ' + weatherData?.current?.feelslike_c + '°C'}
              </Text>
            </View>
            <View style={styles.sunContainer}>
              <Text
                style={styles.sunText}
              >{`Sunrise: ${forecastData?.astro?.sunrise}`}</Text>
              <Text
                style={styles.sunText}
              >{`Sunset: ${forecastData?.astro?.sunset}`}</Text>
            </View>
          </View>
          <View style={styles.bottomContainer}>
            <ScrollView
              horizontal
              showsHorizontalScrollIndicator={false}
              contentContainerStyle={{ paddingHorizontal: 10, gap: 25 }}
            >
              {forecastData?.hour?.map((hourData: any, index: number) => (
                <View key={index} style={styles.forcastContainer}>
                  <Text style={styles.forcastText}>
                    {dayjs(hourData?.time).format('hh:mm A')}
                  </Text>
                  <Image
                    style={styles.forcastIcon}
                    source={{
                      uri: 'https:' + hourData?.condition?.icon,
                    }}
                  />
                  <Text style={styles.forcastText}>{hourData?.temp_c}°C</Text>
                </View>
              ))}
            </ScrollView>
          </View>
        </ImageBackground>
      )}
    </View>
  );
};

export default Home;

const styles = StyleSheet.create({
  background: {
    flex: 1,
    width: '100%',
    height: '100%',
    // backgroundColor: '#2b556e', // dark blue
  },
  overlay: {
    flex: 1,
    justifyContent: 'flex-start', // start from top, let TextInput be on top
    alignItems: 'center',
    paddingTop: 100, // space for TextInput
    paddingHorizontal: 20,
    backgroundColor: 'rgba(0,0,0,0.2)', // slight overlay
  },
  input: {
    width: '100%',
    marginBottom: 30,
    backgroundColor: 'rgba(255,255,255,0.1)',
    height: 30,
  },
  topContainer: {
    alignItems: 'center',
    gap: 15, // space between icon, date, temp, condition
    marginBottom: 50,
  },
  region: {
    fontSize: 22,
    color: '#fff',
    textAlign: 'center',
    fontWeight: '700',
  },
  icon: {
    width: 120,
    height: 120,
    marginBottom: 10,
  },
  text: {
    color: '#fff',
    fontSize: 20,
    fontWeight: 600,
    textAlign: 'center',
  },
  bottomContainer: {
    width: '100%',
    paddingTop: 30,
    alignItems: 'center',
    justifyContent: 'center',
  },
  sunContainer: {
    flexDirection: 'row',
    width: '100%',
    justifyContent: 'space-between',
    marginTop: 20,
    paddingHorizontal: 10,
    color: '#fff',
  },
  sunText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 400,
  },
  forcastContainer: {
    flexDirection: 'column',
    borderRadius: 12,
  },
  forcastText: {
    color: '#fff',
    fontSize: 15,
    fontWeight: 400,
    textAlign: 'center',
  },
  forcastIcon: {
    width: 50,
    height: 50,
  },
});
