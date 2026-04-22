'use strict';

function stripPostAssetPrefix(content, source) {
  if (!content || !source) {
    return content;
  }

  const normalizedSource = source.replace(/\\/g, '/');
  const match = normalizedSource.match(/\/([^/]+)\.md$/);
  if (!match) {
    return content;
  }

  const folderName = match[1]
    .replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    .replace(/-/g, '\\-');
  const markdownImagePrefix = new RegExp('(\\!\\[[^\\]]*\\]\\()' + folderName + '\\/', 'g');
  const htmlImagePrefix = new RegExp('(<img[^>]*src=["\'])' + folderName + '\\/', 'g');

  return content
    .replace(markdownImagePrefix, '$1')
    .replace(htmlImagePrefix, '$1');
}

hexo.extend.filter.register('before_post_render', function(data) {
  if (!data || data.layout !== 'post') {
    return data;
  }

  data.content = stripPostAssetPrefix(data.content, data.source);
  return data;
});

module.exports = {
  stripPostAssetPrefix,
};
