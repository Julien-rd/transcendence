COMPOSE  = docker compose -f docker-compose.yml

all:
	$(COMPOSE) up -d --build

down:
	$(COMPOSE) down

clean: down
	docker system prune -af

fclean:
	$(COMPOSE) down -v
	docker system prune -af

re: fclean all

.PHONY: all down clean fclean re
