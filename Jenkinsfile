pipeline {
  agent any

  triggers {
    githubPush()
  }

  environment {
    BRANCH_NAME = 'develop'
    DOCKER_IMAGE = 'synergy-hub'

    REMOTE_HOST = 'cvprojecthost1.ddns.net'
    REMOTE_USER = 'cuong'

    SSH_CREDENTIALS_ID = 'linux_server_home'
    GIT_CREDENTIALS_ID = 'github-cred'
    DOCKER_CREDENTIALS_ID = 'DOCKER_CRED'

  }

  stages {
    stage('Checkout') {
      steps {
        git branch: env.BRANCH_NAME,
            credentialsId: env.GIT_CREDENTIALS_ID,
            url: 'https://github.com/plgkiet/synergy-hub.git'
      }
    }

    stage('Build & Test Application') {
      steps {
        sh '''
          npm install
          npm run build
        '''
      }
    }

    stage('Build & Push Docker Image') {
      steps {
        withCredentials([usernamePassword(credentialsId: env.DOCKER_CREDENTIALS_ID, usernameVariable: 'DOCKER_USERNAME', passwordVariable: 'DOCKERHUB_TOKEN')]) {
          sh 'echo "$DOCKERHUB_TOKEN" | docker login -u "$DOCKER_USERNAME" --password-stdin'
          sh 'docker build -t "$DOCKER_USERNAME/${DOCKER_IMAGE}:latest" .'
          sh 'docker push "$DOCKER_USERNAME/${DOCKER_IMAGE}:latest"'
          sh 'docker logout'
        }
      }
    }

    stage('Deploy to Ubuntu Server') {
      steps {
        withCredentials([usernamePassword(
            credentialsId: env.DOCKER_CREDENTIALS_ID,
            usernameVariable: 'DOCKER_USERNAME',
            passwordVariable: 'DOCKERHUB_TOKEN'
          )
        ]) {
          sshagent([env.SSH_CREDENTIALS_ID]) {
            sh '''
              set -e
              set +x
              printf '%s' "$DOCKERHUB_TOKEN" | ssh -o BatchMode=yes -o StrictHostKeyChecking=yes "$REMOTE_USER@$REMOTE_HOST" "
                set -e
                trap 'docker logout' EXIT
                docker login -u '$DOCKER_USERNAME' --password-stdin
                docker pull '$DOCKER_USERNAME/$DOCKER_IMAGE:latest'
                if docker container inspect synergy-hub >/dev/null 2>&1; then
                  docker stop synergy-hub
                  docker rm synergy-hub
                fi
                docker run -d --restart unless-stopped --name synergy-hub -p 5874:80 '$DOCKER_USERNAME/$DOCKER_IMAGE:latest'
              "
            '''
          }
        }
      }
    }
  }

  post {
    always {
      echo 'Pipeline finished.'
    }
  }
}
