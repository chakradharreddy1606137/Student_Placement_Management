# Running several copies on Kubernetes

| Need | How it is met |
|---|---|
| Many users | 3 to 8 copies; the autoscaler adds copies when they are busy |
| A copy crashes | It is restarted, and the others keep answering. The website repeats the request it lost |
| Share the traffic | The Service sends visitors only to copies that are ready |
| Update without stopping | A new copy must be ready before an old one stops, and running requests finish first |

The website itself stays on GitHub Pages. The database is **not** included: use a managed MySQL with backups.
All copies share it, so it is the one part that is not duplicated here.

## Before you start

You need a Kubernetes cluster with [metrics-server](https://github.com/kubernetes-sigs/metrics-server)
(for the autoscaler), and an image registry the cluster can read.

## First installation

1. Build and publish the image, then put its name and tag in `kustomization.yaml`:

   ```
   docker build -t YOUR_REGISTRY/placement-backend:1 backend
   docker push YOUR_REGISTRY/placement-backend:1
   ```

2. Copy `secrets.env.example` to `secrets.env` and fill it in. Git ignores that file. Never commit it.

   ```
   kubectl apply -f k8s/namespace.yaml
   kubectl -n placement create secret generic placement-secrets --from-env-file=k8s/secrets.env
   ```

   `JWT_SECRET` is required: without it every copy makes its own key, and logins fail at random.

3. Start it:

   ```
   kubectl apply -k k8s
   kubectl -n placement rollout status deployment/placement-backend
   ```

4. Give it a public address by adapting `ingress.example.yaml`, then build the website with `VITE_API_URL` set to it.

## Update and undo

Publish the image with a **new tag**, change `newTag`, and run `kubectl apply -k k8s` again.

```
kubectl -n placement rollout undo deployment/placement-backend
```

## Test

The **Cluster test** workflow (Actions tab, *Run workflow*) builds the image and tries all of this on a throwaway
cluster: 1,000 students at once, a crash, a live update and growth to 8 copies.
