import { useEffect, useState, type FormEvent } from 'react';
import { cloudEnabled } from '../cloud/config';
import type { SavedGame, User } from '../cloud/firebase';
import type { Preferences } from '../game/preferences';
import type { Messages } from '../i18n';

type Cloud = typeof import('../cloud/firebase');

interface Props {
  t: Messages;
  preferences: Preferences;
  onPreferences: (preferences: Partial<Preferences>) => void;
  currentGame: { pgn: string; result: string; empty: boolean };
  onLoad: (pgn: string) => void;
}

export function Account({ t, preferences, onPreferences, currentGame, onLoad }: Props) {
  const [cloud, setCloud] = useState<Cloud | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [games, setGames] = useState<SavedGame[]>([]);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [message, setMessage] = useState('');
  const [saved, setSaved] = useState(false);
  // Do cloudu zapisujeme až po načtení uložených preferencí, jinak bychom je přepsali.
  const [syncedUid, setSyncedUid] = useState<string | null>(null);

  const fail = (error: unknown) => setMessage(error instanceof Error ? error.message : String(error));

  useEffect(() => {
    if (cloudEnabled) import('../cloud/firebase').then(setCloud, fail);
  }, []);

  useEffect(() => cloud?.watchUser(setUser), [cloud]);

  useEffect(() => {
    setGames([]);
    setSyncedUid(null);
    if (!cloud || !user) return;
    let active = true;
    cloud.loadPreferences(user.uid).then((saved) => {
      if (!active) return;
      if (saved) onPreferences(saved);
      setSyncedUid(user.uid);
    }, fail);
    cloud.listGames(user.uid).then((list) => active && setGames(list), fail);
    return () => {
      active = false;
    };
  }, [cloud, user]);

  useEffect(() => {
    if (cloud && user && syncedUid === user.uid) {
      cloud.savePreferences(user.uid, preferences).catch(fail);
    }
  }, [preferences, syncedUid]);

  async function run(action: () => Promise<unknown>, savesGame = false) {
    setMessage('');
    setSaved(false);
    try {
      await action();
      setSaved(savesGame);
    } catch (error) {
      fail(error);
    }
  }

  // Bez nastaveného Firebase se panel účtu vůbec nezobrazí.
  if (!cloudEnabled) return null;
  if (!cloud) return <section>{message || t.loading}</section>;

  const refresh = async () => user && setGames(await cloud.listGames(user.uid));

  function submit(event: FormEvent) {
    event.preventDefault();
    run(() => cloud!.signInEmail(email, password));
  }

  return (
    <section>
      <h2>{t.account}</h2>
      {!user ? (
        <form onSubmit={submit}>
          <input type="email" placeholder={t.email} autoComplete="email" required value={email} onChange={(e) => setEmail(e.target.value)} />
          <input type="password" placeholder={t.password} autoComplete="current-password" required minLength={6} value={password} onChange={(e) => setPassword(e.target.value)} />
          <div className="row">
            <button type="submit">{t.signIn}</button>
            <button type="button" onClick={() => run(() => cloud.registerEmail(email, password))}>
              {t.register}
            </button>
            <button type="button" onClick={() => run(cloud.signInGoogle)}>
              Google
            </button>
          </div>
        </form>
      ) : (
        <>
          <p>{user.email}</p>
          <div className="row">
            <button
              type="button"
              disabled={currentGame.empty}
              onClick={() =>
                run(async () => {
                  await cloud.saveGame(user.uid, currentGame.pgn, currentGame.result);
                  await refresh();
                }, true)
              }
            >
              {t.save}
            </button>
            <button type="button" onClick={() => run(cloud.logOut)}>
              {t.signOut}
            </button>
          </div>
          <ul className="games">
            {games.map((game) => (
              <li key={game.id}>
                <span>
                  {game.createdAt?.toLocaleString(t.locale) ?? '—'} ({game.result})
                </span>
                <button type="button" onClick={() => onLoad(game.pgn)}>
                  {t.load}
                </button>
                <button
                  type="button"
                  aria-label={t.remove}
                  onClick={() =>
                    run(async () => {
                      await cloud.deleteGame(user.uid, game.id);
                      await refresh();
                    })
                  }
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
        </>
      )}
      {(message || saved) && <p role="status">{message || t.saved}</p>}
    </section>
  );
}
