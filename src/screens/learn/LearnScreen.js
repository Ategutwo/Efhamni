// Guidance articles, plus quick links to the calm plan and saved articles.

import React, { useCallback, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { supabase } from '../../lib/supabase';
import { FOCUS_AREAS } from '../../lib/options';
import { Card, Chips, Field, Heading, Screen, Small, showError } from '../../components/ui';
import { colors, spacing } from '../../theme';

export default function LearnScreen({ navigation }) {
  const [articles, setArticles] = useState([]);
  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');

  useFocusEffect(
    useCallback(() => {
      loadArticles();
    }, [])
  );

  async function loadArticles() {
    const { data, error } = await supabase.from('articles').select('id, title, summary, category, reading_minutes').order('title');
    if (error) return showError(error);
    setArticles(data);
  }

  const shown = articles.filter((article) => {
    const inCategory = category === 'All' || article.category === category;
    const matchesSearch = article.title.toLowerCase().includes(search.trim().toLowerCase());
    return inCategory && matchesSearch;
  });

  return (
    <Screen>
      <View style={styles.row}>
        <Card color={colors.blush} style={styles.flex} onPress={() => navigation.navigate('CalmPlan')}>
          <Heading>🍃 Calm plan</Heading>
          <Small>What helps in hard moments</Small>
        </Card>
        <Card color={colors.butter} style={styles.flex} onPress={() => navigation.navigate('SavedArticles')}>
          <Heading>🔖 Saved</Heading>
          <Small>Articles to read again</Small>
        </Card>
      </View>

      <Heading>Guidance</Heading>
      <Field value={search} onChangeText={setSearch} placeholder="Search articles" />
      <Chips options={['All', ...FOCUS_AREAS]} selected={category} onChange={setCategory} />

      {shown.length === 0 && <Small>No articles match.</Small>}
      {shown.map((article) => (
        <Card key={article.id} onPress={() => navigation.navigate('Article', { articleId: article.id })}>
          <Small>
            {article.category} · {article.reading_minutes} min read
          </Small>
          <Heading>{article.title}</Heading>
          <Small>{article.summary}</Small>
        </Card>
      ))}
    </Screen>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.md },
  flex: { flex: 1 },
});
