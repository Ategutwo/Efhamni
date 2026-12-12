// Read one article, and save it for later.

import React, { useEffect, useState } from 'react';
import { supabase } from '../../lib/supabase';
import { useApp } from '../../context/AppContext';
import { Body, Button, Card, Loading, Screen, Small, Title, showError } from '../../components/ui';
import { colors } from '../../theme';

export default function ArticleScreen({ route }) {
  const { articleId } = route.params;
  const { user } = useApp();
  const [article, setArticle] = useState(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    loadArticle();
  }, [articleId]);

  async function loadArticle() {
    const articleResult = await supabase.from('articles').select('*').eq('id', articleId).single();
    if (articleResult.error) return showError(articleResult.error);

    const savedResult = await supabase
      .from('saved_articles')
      .select('article_id')
      .eq('article_id', articleId)
      .maybeSingle();

    setArticle(articleResult.data);
    setSaved(savedResult.data !== null);
  }

  async function toggleSaved() {
    const { error } = saved
      ? await supabase.from('saved_articles').delete().eq('article_id', articleId).eq('user_id', user.id)
      : await supabase.from('saved_articles').insert({ article_id: articleId });
    if (error) return showError(error);
    setSaved(!saved);
  }

  if (!article) return <Loading />;

  // The body is stored as paragraphs separated by a blank line.
  const paragraphs = article.body.split('\n\n');

  return (
    <Screen>
      <Small>
        {article.category} · {article.reading_minutes} min read
      </Small>
      <Title>{article.title}</Title>
      <Button title={saved ? '✓ Saved' : 'Save for later'} variant="secondary" onPress={toggleSaved} />

      {paragraphs.map((paragraph, index) => (
        <Body key={index}>{paragraph.trim()}</Body>
      ))}

      <Card color={colors.muted}>
        <Small>General information to support families. It is not medical advice.</Small>
      </Card>
    </Screen>
  );
}
