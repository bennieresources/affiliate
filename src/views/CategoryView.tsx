import React from 'react';
import {SeoHead} from '../components/common/SeoHead';
import {ReadingArchive,type ReadingEntry} from '../components/common/ReadingArchive';
import {allGuides} from '../data/guidesData';
import {categoriesList} from '../config/siteConfig';
import type {CategoryId} from '../types';
interface CategoryViewProps{categoryId?:CategoryId|'all';onNavigate:(path:string)=>void}
const entries:ReadingEntry[]=allGuides.map(g=>({id:g.id,href:'/'+g.slug.replace(/^\/+/,''),title:g.title,description:g.excerpt,topic:categoriesList.find(c=>c.id===g.category)?.name||g.category,detail:g.readTimeMinutes+' min read',image:g.coverImage,imageAlt:g.coverAlt,keywords:g.tags}));
export const CategoryView:React.FC<CategoryViewProps>=({categoryId='all'})=>{
 const category=categoriesList.find(c=>c.id===categoryId);
 const title=categoryId==='ecommerce'?'Ecommerce & store guides':categoryId==='creator-tools'?'Creator & design guides':categoryId==='website-tools'?'Website & hosting guides':'Guides for building an online business';
 const description=categoryId==='all'?'Practical tutorials and working notes for print on demand, ecommerce, design and independent websites. Start with a task, then work through the steps.':category?.description||'Practical guides to building and selling online.';
 const visible=categoryId==='all'?entries:entries.filter(g=>g.topic===category?.name);
 return <><SeoHead title={title+' | Bennie Tay Resources'} description={description} canonicalPath={categoryId==='all'?'/guides':'/'+categoryId}/><ReadingArchive kind="guides" title={title} description={description} entries={visible} featuredId={visible[0]?.id}/>{categoryId!=='all'&&<div className="rd-category-back"><a href="/guides">Browse all guides →</a></div>}</>;
};
