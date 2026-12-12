// Information many screens need: who is signed in, their profile, their
// children, and which child is selected right now.
//
// Any screen can read it with:
//   const { profile, child } = useApp();

import React, { createContext, useContext, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase';

const AppContext = createContext(null);

export function AppProvider({ children: content }) {
  const [session, setSession] = useState(null);
  const [sessionChecked, setSessionChecked] = useState(false);
  const [profile, setProfile] = useState(null);
  const [children, setChildren] = useState([]);
  const [selectedChildId, setSelectedChildId] = useState(null);
  const [familyLoadedFor, setFamilyLoadedFor] = useState(null); // the user id the family was loaded for

  // Listen for sign in and sign out.
  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setSessionChecked(true);
    });

    const { data } = supabase.auth.onAuthStateChange((_event, newSession) => {
      setSession(newSession);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  // Load the family whenever a different user signs in.
  const userId = session?.user?.id || null;
  useEffect(() => {
    if (userId) {
      loadFamily();
    } else {
      setProfile(null);
      setChildren([]);
      setSelectedChildId(null);
      setFamilyLoadedFor(null);
    }
  }, [userId]);

  async function loadFamily() {
    const profileResult = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();
    const childrenResult = await supabase.from('children').select('*').order('created_at');
    setProfile(profileResult.data);
    setChildren(childrenResult.data || []);
    setFamilyLoadedFor(userId);
  }

  // Still waiting for the saved login, or for this user's family.
  const loading = !sessionChecked || (userId !== null && familyLoadedFor !== userId);

  // The selected child, or the first child if none has been picked yet.
  const child = children.find((c) => c.id === selectedChildId) || children[0] || null;

  const value = {
    session,
    user: session?.user || null,
    profile,
    children,
    child,
    loading,
    selectChild: setSelectedChildId,
    reloadFamily: loadFamily,
  };

  return <AppContext.Provider value={value}>{content}</AppContext.Provider>;
}

export function useApp() {
  return useContext(AppContext);
}
