import type { Metadata } from 'next';
import Link from 'next/link';
export const metadata: Metadata = { title: 'Our story', description: 'Why the dough takes three days and the baking takes ninety seconds.' };
export default function Page() {
  return (
    <main>
      <section className="band photo"><img data-m="drift" src="/photo/dough.webp" alt="Hands pressing out pizza dough on a floured table" /><h1>We are slow<br />on purpose.</h1></section>
      <div className="page prose">
        <p className="lead">Good dough is mostly waiting. Ours rests for two days in the cold, so the crust comes out light, a little sour and full of big bubbles.</p>
        <div className="row"><div className="fold"><img data-m="fold" src="/photo/chef.webp" alt="A cook sliding a pizza into a brick oven" loading="lazy" /></div><div><h2>One oven does it all.</h2><p>The stone sits at 900°F. Pizza takes ninety seconds. Garlic bread toasts right beside it.</p><p>We turn every pizza once, by hand, and pull it when the edges have black spots. Those spots are the good part.</p></div></div>
        <div className="row flip"><div className="fold"><img data-m="fold" src="/photo/cheese.webp" alt="Hands scattering cheese over tomato sauce" loading="lazy" /></div><div><h2>Short list, good things.</h2><p>Tomato, cheese, basil, oil. When there are only four things on a pizza, all four have to be right.</p><Link className="btn red" href="/menu">See the menu</Link></div></div>
      </div>
    </main>
  );
}
