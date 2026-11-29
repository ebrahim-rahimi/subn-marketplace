import js from '@eslint/js'
import react from 'eslint-plugin-react'
import hooks from 'eslint-plugin-react-hooks'
import globals from 'globals'
export default [
  {ignores:['dist','node_modules']},
  js.configs.recommended,
  {files:['**/*.{js,jsx}'],languageOptions:{globals:{...globals.browser,...globals.node},parserOptions:{ecmaFeatures:{jsx:true}},sourceType:'module'},
   plugins:{react,'react-hooks':hooks},settings:{react:{version:'18'}},
   rules:{...react.configs.recommended.rules,...hooks.configs.recommended.rules,'react/prop-types':'off','react/no-unescaped-entities':'off','react/react-in-jsx-scope':'off','no-unused-vars':['warn',{argsIgnorePattern:'^_'}]}}
]
