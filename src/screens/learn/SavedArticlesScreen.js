// Articles the parent saved.

import React, { useCallback, useState } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../../lib/supabase';
import { Card, EmptyState, Heading, Screen, Small, showError } from '../../components/ui';

export default function SavedArticlesScreen({ navigation }) {
  const [saved, setSaved] = useState(null);

  useFocusEffect(
    useCallback(() => {
      loadSaved();
    }, [])
  );

  async function loadSaved() {
    // "articles(...)" pulls in the article each saved row points to.
    const { data, error } = await supabase
      .from('saved_articles')
      .select('saved_at, articles(id, title, summary, category)')
      .order('saved_at', { ascending: false });
    if (error) return showError(error);
    setSaved(data);
  }

  return (
    <Screen>
      {saved !== null && saved.length === 0 && (
        <EmptyState emoji="🔖" title="Nothing saved yet" text='Tap "Save for later" on an article to keep it here.' />
      )}
      {saved?.map(({ articles: article }) => (
        <Card key={article.id} onPress={() => navigation.navigate('Article', { articleId: article.id })}>
          <Small>{article.category}</Small>
          <Heading>{article.title}</Heading>
          <Small>{article.summary}</Small>
        </Card>
      ))}
    </Screen>
  );
}
