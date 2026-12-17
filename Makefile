COMPOSE     = docker compose -f docker-compose.yml
COMPOSE_DEV = docker compose -f docker-compose.dev.yml

all:
	$(COMPOSE) up -d --build

web:
	$(COMPOSE_DEV) up web

game:
	$(COMPOSE_DEV) up game

down:
	$(COMPOSE) down

logs:
	$(COMPOSE) logs -f

clean:
	$(COMPOSE) down --rmi local

fclean:
	$(COMPOSE) down --rmi all -v --remove-orphans

re: fclean all

.PHONY: all web game down clean fclean re
