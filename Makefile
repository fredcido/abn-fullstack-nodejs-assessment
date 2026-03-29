.PHONY: dev dev-backend dev-frontend infra test

infra:
	docker compose up db elasticsearch -d

dev-backend:
	cd backend && DATABASE_URL=postgres://user:password@localhost:5432/mydatabase ELASTICSEARCH_HOST=http://localhost:9200 npm run start

dev-frontend:
	cd frontend && npm run serve

dev: infra
	$(MAKE) -j2 dev-backend dev-frontend

test:
	cd backend && npm test
	cd frontend && npm test
